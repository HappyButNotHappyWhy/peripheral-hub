//! Bundled OpenMouse Bridge lifecycle.
//!
//! Modern WebView2 (Chromium 153+) blocks WebHID access to the protected control interface
//! used by most Razer mice. OpenMouse solves this with its companion helper, OpenMouse Bridge.
//! Instead of asking the user to install it separately, Peripheral Hub ships the official
//! portable Windows build as an app resource, starts it in headless mode while the hub runs,
//! and stops it again on exit.
//!
//! The Bridge child gets its own config file under the hub's app config directory with
//! autostart and self-updates disabled, so it never registers a Windows startup entry, never
//! displays a tray icon, and never rewrites files inside the installed app directory. Hybrid
//! device mode is kept on, so Bridge re-applies the saved mouse settings automatically whenever
//! the web configurator is not connected. On Windows the child is also placed in a kill-on-close
//! Job Object, so it cannot outlive the hub even if the hub crashes.

use std::fs;
use std::net::{Ipv4Addr, SocketAddr, TcpStream};
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use std::time::Duration;

use serde_json::{Map, Value};
use tauri::{AppHandle, Manager};

/// Loopback port hard-coded in OpenMouse and OpenMouse Bridge.
const BRIDGE_PORT: u16 = 17846;
/// Folder and executable name inside the bundled resources / repository.
const BRIDGE_FOLDER: &str = "openmouse-bridge";
const BRIDGE_EXE: &str = "openmouse-bridge.exe";

/// Updates the bundled Bridge config in place: `autostartConfigured: true` stops Bridge from
/// adding a Windows Run entry, `automaticUpdates: false` stops it from updating files inside
/// the app installation directory, `trayHintShown: true` suppresses the first-run hint, and
/// `hybridMode: true` makes Bridge drive the mouse itself whenever the OpenMouse page is not
/// connected, re-applying the saved default profile (DPI, polling rate, switch mode) natively
/// after replug, reboot or closing the hub — the auto-apply for Razer and Logitech mice.
/// Every other setting already stored by Bridge (games, battery thresholds, profiles, allowed
/// origins, ...) is preserved instead of being reset on each launch.
fn prepare_bridge_config(config_path: &Path) -> std::io::Result<()> {
    let mut config: Value = fs::read_to_string(config_path)
        .ok()
        .and_then(|raw| serde_json::from_str(raw.trim_start_matches('\u{feff}')).ok())
        .filter(Value::is_object)
        .unwrap_or_else(|| Value::Object(Map::new()));
    if let Some(object) = config.as_object_mut() {
        object.insert("automaticUpdates".to_string(), Value::Bool(false));
        object.insert("autostartConfigured".to_string(), Value::Bool(true));
        object.insert("hybridMode".to_string(), Value::Bool(true));
        object.insert("trayHintShown".to_string(), Value::Bool(true));
    }
    let mut json = serde_json::to_string_pretty(&config).map_err(std::io::Error::other)?;
    json.push('\n');
    let tmp = config_path.with_extension("json.tmp");
    let result = fs::write(&tmp, json).and_then(|_| fs::rename(&tmp, config_path));
    if result.is_err() {
        let _ = fs::remove_file(&tmp);
    }
    result
}

#[cfg(target_os = "windows")]
use std::os::windows::io::AsRawHandle;
#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;
#[cfg(target_os = "windows")]
use windows_sys::Win32::Foundation::{CloseHandle, HANDLE};

#[cfg(target_os = "windows")]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

/// A kill-on-close Windows Job Object. Closing the handle (including when the hub process
/// exits or crashes) terminates every process assigned to the job and its descendants.
#[cfg(target_os = "windows")]
struct BridgeJob(HANDLE);

#[cfg(target_os = "windows")]
unsafe impl Send for BridgeJob {}
#[cfg(target_os = "windows")]
unsafe impl Sync for BridgeJob {}

#[cfg(target_os = "windows")]
impl Drop for BridgeJob {
    fn drop(&mut self) {
        unsafe {
            CloseHandle(self.0);
        }
    }
}

#[cfg(target_os = "windows")]
fn attach_kill_on_close_job(child: &Child) -> Option<BridgeJob> {
    use std::mem::{size_of, zeroed};
    use std::ptr::null;

    use windows_sys::Win32::System::JobObjects::{
        AssignProcessToJobObject, CreateJobObjectW, JobObjectExtendedLimitInformation,
        SetInformationJobObject, JOBOBJECT_EXTENDED_LIMIT_INFORMATION,
        JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE,
    };

    unsafe {
        let handle = CreateJobObjectW(null(), null());
        if handle.is_null() {
            return None;
        }
        let job = BridgeJob(handle);

        let mut info: JOBOBJECT_EXTENDED_LIMIT_INFORMATION = zeroed();
        info.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
        let configured = SetInformationJobObject(
            job.0,
            JobObjectExtendedLimitInformation,
            &info as *const _ as *const core::ffi::c_void,
            size_of::<JOBOBJECT_EXTENDED_LIMIT_INFORMATION>() as u32,
        );
        if configured == 0 {
            return None;
        }

        let process = child.as_raw_handle() as HANDLE;
        if AssignProcessToJobObject(job.0, process) == 0 {
            return None;
        }
        Some(job)
    }
}

struct OwnedBridge {
    child: Child,
    #[cfg(target_os = "windows")]
    _job: Option<BridgeJob>,
}

/// Managed Tauri state holding the bundled Bridge child, if this hub instance started it.
#[derive(Default)]
pub struct BridgeProcess {
    inner: Mutex<Option<OwnedBridge>>,
}

impl BridgeProcess {
    /// Starts the bundled Bridge unless our own child is still alive or another Bridge is
    /// already listening on its loopback port (for example a separately installed Bridge, or
    /// another running Hub instance). If our child exited unexpectedly, it is replaced.
    pub fn start(&self, app: &AppHandle) {
        let mut slot = match self.inner.lock() {
            Ok(slot) => slot,
            Err(_) => return,
        };

        let mut stale = false;
        if let Some(owned) = slot.as_mut() {
            match owned.child.try_wait() {
                Ok(None) => return,
                Ok(Some(status)) => {
                    eprintln!(
                        "[peripheral-hub] bundled OpenMouse Bridge exited ({status}); restarting"
                    );
                    stale = true;
                }
                Err(error) => {
                    eprintln!(
                        "[peripheral-hub] could not check bundled OpenMouse Bridge status: {error}"
                    );
                    stale = true;
                }
            }
        }
        if stale {
            *slot = None;
        }

        if bridge_is_listening() {
            eprintln!("[peripheral-hub] OpenMouse Bridge already running; using the existing one");
            return;
        }

        let Some(exe) = find_bundled_exe(app) else {
            eprintln!(
                "[peripheral-hub] bundled OpenMouse Bridge not found; Razer mice that need Bridge will not be detected"
            );
            return;
        };
        let Ok(config_dir) = app.path().app_config_dir() else {
            eprintln!("[peripheral-hub] could not resolve the app config folder for OpenMouse Bridge");
            return;
        };
        let config_dir = config_dir.join(BRIDGE_FOLDER);
        let config_path = config_dir.join("config.json");
        if let Err(error) = fs::create_dir_all(&config_dir) {
            eprintln!(
                "[peripheral-hub] could not create OpenMouse Bridge config folder {}: {error}",
                config_dir.display()
            );
            return;
        }
        if let Err(error) = prepare_bridge_config(&config_path) {
            eprintln!(
                "[peripheral-hub] could not write OpenMouse Bridge config {}: {error}",
                config_path.display()
            );
            return;
        }

        let mut command = Command::new(&exe);
        command
            .arg("--headless")
            .env("OPENMOUSE_BRIDGE_CONFIG", &config_path)
            .current_dir(exe.parent().unwrap_or_else(|| std::path::Path::new(".")))
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null());
        #[cfg(target_os = "windows")]
        command.creation_flags(CREATE_NO_WINDOW);

        match command.spawn() {
            Ok(child) => {
                let mut owned = OwnedBridge {
                    child,
                    #[cfg(target_os = "windows")]
                    _job: None,
                };
                #[cfg(target_os = "windows")]
                {
                    owned._job = attach_kill_on_close_job(&owned.child);
                    if owned._job.is_none() {
                        eprintln!(
                            "[peripheral-hub] warning: could not attach a kill-on-close job to OpenMouse Bridge"
                        );
                    }
                }
                *slot = Some(owned);
                eprintln!(
                    "[peripheral-hub] started bundled OpenMouse Bridge ({})",
                    exe.display()
                );
            }
            Err(error) => {
                eprintln!(
                    "[peripheral-hub] could not start bundled OpenMouse Bridge {}: {error}",
                    exe.display()
                );
            }
        }
    }

    /// Stops the bundled Bridge if this Hub instance started it. Safe to call more than once.
    pub fn stop(&self) {
        let owned = self.inner.lock().ok().and_then(|mut slot| slot.take());
        if let Some(mut owned) = owned {
            let _ = owned.child.kill();
            let _ = owned.child.wait();
            // Dropping `owned` closes the Job Object, which also catches any helper child.
        }
    }
}

pub(crate) fn bridge_is_listening() -> bool {
    let address = SocketAddr::from((Ipv4Addr::LOCALHOST, BRIDGE_PORT));
    TcpStream::connect_timeout(&address, Duration::from_millis(200)).is_ok()
}

fn find_bundled_exe(app: &AppHandle) -> Option<PathBuf> {
    if let Ok(resource_dir) = app.path().resource_dir() {
        let candidate = resource_dir.join(BRIDGE_FOLDER).join(BRIDGE_EXE);
        if candidate.is_file() {
            return Some(candidate);
        }
    }
    // Tauri's dev command can run the binary straight from target/debug without copying
    // resources; fall back to the repository copy in debug builds only.
    #[cfg(debug_assertions)]
    {
        let candidate = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join(BRIDGE_FOLDER)
            .join(BRIDGE_EXE);
        if candidate.is_file() {
            return Some(candidate);
        }
    }
    None
}
