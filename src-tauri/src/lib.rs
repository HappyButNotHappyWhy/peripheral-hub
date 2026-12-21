//! Peripheral Hub — native shell for web-based device configurators.
//!
//! # Architecture
//!
//! One native window (`main`) hosts a local shell webview plus one remote webview per tab
//! (Tauri's `unstable` multiwebview API):
//!
//! * `main`     – local Vite UI (sidebar + stage placeholder). Covers the whole client area,
//!   auto-resizes with the window, and is the only webview holding Tauri IPC access.
//! * `mouse`    – built-in tab, default <https://hub.rapoo.com/>. Editable (name + URL).
//! * `keyboard` – built-in tab, default <https://leobog.driveall.cn/#/>. Editable (name + URL).
//! * `logitech` – built-in tab, default <https://control.openmouse.app/> (OpenMouse configurator
//!   for Logitech and Razer mice; on Chromium 153+ most Razer models also need the
//!   OpenMouse Bridge helper running, and the hub injects its auto-apply shim so staged
//!   changes flash to the mouse without a click). Editable (name + URL).
//! * `headset`  – built-in tab, default <https://blzkz.github.io/open-headset-control-panel/>
//!   (Open Headset Control Panel WebHID configurator for Logitech headsets and
//!   other gaming headsets). Editable (name + URL).
//! * `settings` – built-in tab, rendered by the local shell itself (not a webview): close-to-tray
//!   and sign-in switches plus OpenMouse Bridge status. Always last in the sidebar.
//! * `hub-N`    – user-added links. Editable and removable.
//!
//! Closing the window hides the hub to the system tray (Settings switch, on by default) so the
//! bundled OpenMouse Bridge keeps applying mouse profiles in the background; the tray menu or a
//! tray click restores it, and tray → Quit stops the hub and the Bridge.
//!
//! Every remote page is loaded as a real top-level page in its own native WebView2 webview —
//! never in an iframe — so logins, storage and WebHID (`navigator.hid`) device choosers work.
//! The shell measures its empty stage element and calls [`layout_webviews`] so Rust can place
//! the remote webviews exactly over it, then [`show_tab`] swaps which one is visible.
//!
//! # Security model
//!
//! * Every remote webview is locked to the origin of the URL it is currently configured with:
//!   it may only render that exact host and port. An `http://` link may upgrade to `https://`
//!   on the same host/port; an `https://` link can never be redirected down to `http://`.
//! * Any other `http(s)` link opens in the system browser instead.
//! * `window.open` / `target="_blank"` never creates in-app windows: same-origin targets navigate
//!   the current webview, other `http(s)` URLs go to the system browser, everything else is denied.
//! * WebView2 permission requests from remote pages are denied except clipboard-read and autoplay.
//!   WebHID is not one of those permissions: WebView2 handles the HID device chooser natively.
//! * The `default` capability targets only the local `main` webview (`local: true`, no
//!   `remote.urls`), so remote pages cannot invoke Tauri commands or plugins. The commands below
//!   additionally re-check the caller's label as defence in depth.

use std::collections::HashMap;
use std::collections::HashSet;
use std::fs;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};

use serde::{Deserialize, Serialize};
mod bridge;

use bridge::BridgeProcess;
use tauri::{
    webview::{
        NewWindowResponse, PageLoadEvent, PermissionKind, PermissionResponse, WebviewBuilder,
    },
    window::Color,
    AppHandle, Emitter, EventTarget, LogicalPosition, LogicalSize, Manager, PhysicalPosition,
    PhysicalSize, State, Theme, Url, Webview, WebviewUrl, WindowEvent, Wry,
};
use tauri_plugin_autostart::ManagerExt as AutolaunchManagerExt;
use tauri_plugin_updater::UpdaterExt;

/// Label of the native window that hosts every webview.
const WINDOW_LABEL: &str = "main";
/// Label of the local shell webview (Vite UI). Kept identical to the window label.
const SHELL_LABEL: &str = "main";

/// Built-in tab keys (also used as their webview labels).
const MOUSE_KEY: &str = "mouse";
const KEYBOARD_KEY: &str = "keyboard";
const LOGITECH_KEY: &str = "logitech";
const HEADSET_KEY: &str = "headset";
/// The Settings tab is local shell UI, not a remote webview; it is appended to the tab list
/// after the built-ins and custom links and excluded from every webview operation.
const SETTINGS_KEY: &str = "settings";
/// Display order of the built-in tabs; they always stay first in the sidebar.
const BUILTIN_KEYS: [&str; 4] = [MOUSE_KEY, KEYBOARD_KEY, LOGITECH_KEY, HEADSET_KEY];

/// System tray identity (close-to-tray) and its menu item ids.
const TRAY_ID: &str = "hub-tray";
const TRAY_SHOW_ID: &str = "tray-show";
const TRAY_QUIT_ID: &str = "tray-quit";

/// Default start pages of the built-in tabs.
const RAPOO_URL: &str = "https://hub.rapoo.com/";
const LEOBOG_URL: &str = "https://leobog.driveall.cn/#/";
/// OpenMouse is an open-source mouse configurator covering most Logitech mice
/// (G502 family, G305/G304, G Pro Wireless / Superlight, MX Master, ...) and dozens of Razer
/// mice (DeathAdder, Viper, Basilisk, Naga, ...).
const OPENMOUSE_URL: &str = "https://control.openmouse.app/";
/// Open Headset Control Panel is an open-source WebHID configurator for Logitech headsets
/// (G733, G633/G635/G933/G935, G533/G535, G431/G432/G433, PRO X Wireless, ...) and headsets
/// from other brands.
const OPENHEADSET_URL: &str = "https://blzkz.github.io/open-headset-control-panel/";
/// Compatibility shim for Open Headset Control Panel Web (injected only into the `headset`
/// webview as a document-start script; a no-op on any other origin).
const HEADSET_COMPAT_SCRIPT: &str = include_str!("headset_compat.js");
/// Auto-apply shim for OpenMouse Control (injected only into the `logitech` webview as a
/// document-start script; a no-op on any other origin). OpenMouse stages every device change
/// behind an "Apply changes" bar and writes nothing until it is clicked; the shim clicks it
/// automatically once changes settle, so Razer and Logitech mice update live and Bridge keeps
/// its default profile in sync for hybrid-mode auto-apply.
const OPENMOUSE_COMPAT_SCRIPT: &str = include_str!("openmouse_compat.js");
const RAPOO_BRAND: &str = "Rapoo";
const LEOBOG_BRAND: &str = "LEOBOG";
const OPENMOUSE_BRAND: &str = "OpenMouse";
const OPENHEADSET_BRAND: &str = "OpenHeadset";
const MOUSE_TITLE: &str = "Mouse";
const KEYBOARD_TITLE: &str = "Keyboard";
const LOGITECH_TITLE: &str = "Logitech & Razer";
const HEADSET_TITLE: &str = "Headset";

/// Upper bound on user-added links so the app cannot be turned into a webview farm by accident.
const MAX_CUSTOM_TABS: usize = 24;
/// Longest tab title accepted (characters).
const MAX_TITLE_CHARS: usize = 40;

/// Matches `--bg` in `src/styles.css` so newly created webviews never flash white.
const BACKGROUND: Color = Color(11, 13, 18, 255);

/// Logical dimensions of the initial window.
const INITIAL_WIDTH: f64 = 1320.0;
const INITIAL_HEIGHT: f64 = 860.0;
const MIN_WIDTH: f64 = 780.0;
const MIN_HEIGHT: f64 = 560.0;

/// Mirror `--sidebar-width`, `--sidebar-width-compact` and the `max-width: 900px` breakpoint
/// in `src/styles.css`. They give the shell's stage an accurate bounds estimate at creation
/// time (the shell's first `layout_webviews` report then supplies the exact measured rect).
const SIDEBAR_WIDTH: f64 = 264.0;
const SIDEBAR_WIDTH_COMPACT: f64 = 84.0;
const COMPACT_MAX_WIDTH: f64 = 900.0;

// -------------------------------------------------------------------------------------------------
// Tab model & persisted settings
// -------------------------------------------------------------------------------------------------

/// A tab as sent to the shell (`list_tabs`, `add_tab`, `edit_tab`).
#[derive(Clone, Debug, Serialize, Deserialize)]
struct TabInfo {
    /// Unique key, also the webview label: built-in key or `hub-N`.
    key: String,
    /// Primary label shown in the sidebar (editable).
    title: String,
    /// Secondary label: vendor name for unmodified built-ins, host name otherwise.
    brand: String,
    /// Configured start URL (editable).
    url: String,
    /// `mouse`, `keyboard`, `logitech`, `headset` or `custom` — drives the icon and
    /// accent colour in the shell.
    kind: String,
    /// Whether the user may remove this tab (custom links only).
    removable: bool,
    /// Built-in tab whose name or URL differs from the default (resettable).
    modified: bool,
}

/// Custom tab as stored on disk.
#[derive(Clone, Debug, Serialize, Deserialize)]
struct StoredTab {
    key: String,
    title: String,
    url: String,
}

/// Overridden built-in tab as stored on disk.
#[derive(Clone, Debug, Serialize, Deserialize)]
struct StoredOverride {
    title: String,
    url: String,
}

/// Overrides for the built-in tabs.
#[derive(Clone, Debug, Default, Serialize, Deserialize)]
struct StoredOverrides {
    #[serde(default)]
    mouse: Option<StoredOverride>,
    #[serde(default)]
    keyboard: Option<StoredOverride>,
    #[serde(default)]
    logitech: Option<StoredOverride>,
    /// Legacy override for the removed standalone Razer tab. Accepted on load and migrated to
    /// `logitech` when that has no override of its own; never written again.
    #[serde(default, skip_serializing)]
    razer: Option<StoredOverride>,
    #[serde(default)]
    headset: Option<StoredOverride>,
}

impl StoredOverrides {
    fn slot_mut(&mut self, key: &str) -> Option<&mut Option<StoredOverride>> {
        match key {
            MOUSE_KEY => Some(&mut self.mouse),
            KEYBOARD_KEY => Some(&mut self.keyboard),
            LOGITECH_KEY => Some(&mut self.logitech),
            HEADSET_KEY => Some(&mut self.headset),
            _ => None,
        }
    }
}

/// User-facing hub options shown on the Settings tab, persisted in `tabs.json`.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Settings {
    /// Close button hides the window to the system tray instead of quitting, so the bundled
    /// OpenMouse Bridge keeps applying mouse profiles in the background.
    #[serde(default = "default_close_to_tray")]
    close_to_tray: bool,
    /// Shell color theme id (`slate`, `ocean`, `violet`, `ember`, `contrast`).
    #[serde(default = "default_theme")]
    theme: String,
}

/// Themes offered on the Settings tab. Must stay in sync with `THEMES` in `src/main.js` and the
/// `:root[data-theme=...]` blocks in `src/styles.css`.
const THEMES: [&str; 5] = ["slate", "ocean", "violet", "ember", "contrast"];

fn default_close_to_tray() -> bool {
    // Trays are what peripheral companion apps do; opt out on the Settings tab.
    true
}

fn default_theme() -> String {
    "slate".to_string()
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            close_to_tray: default_close_to_tray(),
            theme: default_theme(),
        }
    }
}

/// `--bg` of each theme in `src/styles.css`, so webviews created while a theme is active are
/// born with the matching color and never flash a different one.
fn background_for_theme(theme: &str) -> Color {
    match theme {
        "ocean" => Color(8, 18, 32, 255),
        "violet" => Color(13, 9, 24, 255),
        "ember" => Color(20, 13, 10, 255),
        "contrast" => Color(0, 0, 0, 255),
        _ => BACKGROUND,
    }
}

/// Contents of `<app config dir>/tabs.json`.
#[derive(Clone, Debug, Serialize, Deserialize)]
struct StoredConfig {
    #[serde(default)]
    tabs: Vec<StoredTab>,
    #[serde(default)]
    overrides: StoredOverrides,
    #[serde(default = "default_active")]
    active: String,
    #[serde(default)]
    settings: Settings,
}

fn default_active() -> String {
    MOUSE_KEY.to_string()
}

impl Default for StoredConfig {
    fn default() -> Self {
        Self {
            tabs: Vec::new(),
            overrides: StoredOverrides::default(),
            active: default_active(),
            settings: Settings::default(),
        }
    }
}

/// Snapshot returned by `list_tabs`.
#[derive(Serialize)]
struct Snapshot {
    tabs: Vec<TabInfo>,
    active: String,
    settings: Settings,
    /// Live state of the Windows sign-in entry, read from the system.
    autostart_enabled: bool,
}

/// Result of `check_update`: present only when a newer signed release exists.
#[derive(Serialize)]
struct UpdateInfo {
    current_version: String,
    version: String,
    date: Option<String>,
    notes: String,
}

/// The Settings tab entry shown last in the sidebar. Local shell UI, so no webview and URL.
fn settings_tab() -> TabInfo {
    TabInfo {
        key: SETTINGS_KEY.to_string(),
        title: "Settings".to_string(),
        brand: "Local".to_string(),
        url: String::new(),
        kind: SETTINGS_KEY.to_string(),
        removable: false,
        modified: false,
    }
}

fn default_title(key: &str) -> &'static str {
    match key {
        MOUSE_KEY => MOUSE_TITLE,
        KEYBOARD_KEY => KEYBOARD_TITLE,
        LOGITECH_KEY => LOGITECH_TITLE,
        HEADSET_KEY => HEADSET_TITLE,
        _ => "Link",
    }
}

fn default_url(key: &str) -> &'static str {
    match key {
        MOUSE_KEY => RAPOO_URL,
        KEYBOARD_KEY => LEOBOG_URL,
        LOGITECH_KEY => OPENMOUSE_URL,
        HEADSET_KEY => OPENHEADSET_URL,
        _ => "",
    }
}

fn default_brand(key: &str) -> &'static str {
    match key {
        MOUSE_KEY => RAPOO_BRAND,
        KEYBOARD_KEY => LEOBOG_BRAND,
        LOGITECH_KEY => OPENMOUSE_BRAND,
        HEADSET_KEY => OPENHEADSET_BRAND,
        _ => "",
    }
}

/// Builds a built-in tab, applying a saved override when present and valid.
fn builtin_tab(key: &str, over: Option<&StoredOverride>) -> TabInfo {
    let def_title = default_title(key);
    let def_url = default_url(key);
    let def_brand = default_brand(key);

    if let Some(saved) = over {
        if let Ok(url) = normalize_url(&saved.url) {
            let title = clean_title(&saved.title, def_title);
            let url_string = url.as_str().to_string();
            if url_string != def_url || title != def_title {
                let brand = if url_string == def_url {
                    def_brand.to_string()
                } else {
                    url.host_str().unwrap_or(def_brand).to_string()
                };
                return TabInfo {
                    key: key.to_string(),
                    title,
                    brand,
                    url: url_string,
                    kind: key.to_string(),
                    removable: false,
                    modified: true,
                };
            }
        }
    }

    TabInfo {
        key: key.to_string(),
        title: def_title.to_string(),
        brand: def_brand.to_string(),
        url: def_url.to_string(),
        kind: key.to_string(),
        removable: false,
        modified: false,
    }
}

/// Custom keys look like `hub-<number>`; anything else in the config file is replaced.
fn valid_custom_key(key: &str) -> bool {
    let Some(rest) = key.strip_prefix("hub-") else {
        return false;
    };
    !rest.is_empty() && rest.bytes().all(|b| b.is_ascii_digit())
}

fn next_custom_key(used: &HashSet<String>) -> String {
    let mut n: u32 = 1;
    loop {
        let key = format!("hub-{n}");
        if !used.contains(&key) {
            return key;
        }
        n += 1;
    }
}

/// Webviews only ever load the origin of the URL they are configured with. An `http://` link
/// may upgrade to https on the same host/port; https links never downgrade to http.
#[derive(Clone, Debug)]
struct NavPolicy {
    host: String,
    port: Option<u16>,
    allow_http: bool,
}

impl NavPolicy {
    fn for_url(url: &Url) -> Self {
        Self {
            host: url.host_str().unwrap_or_default().to_string(),
            port: url.port(),
            allow_http: url.scheme() == "http",
        }
    }

    fn allows(&self, url: &Url) -> bool {
        if url.host_str() != Some(self.host.as_str()) || url.port() != self.port {
            return false;
        }
        match url.scheme() {
            "https" => true,
            "http" => self.allow_http,
            _ => false,
        }
    }
}

// -------------------------------------------------------------------------------------------------
// State
// -------------------------------------------------------------------------------------------------

/// Stage rectangle (logical pixels) that the remote webviews are placed on.
#[derive(Clone, Copy, Debug)]
struct StageBounds {
    position: LogicalPosition<f64>,
    size: LogicalSize<f64>,
}

#[derive(Default)]
struct HubStateInner {
    /// All tabs in sidebar order: built-ins first, then custom links.
    tabs: Vec<TabInfo>,
    /// Live navigation policy per webview label. The webview closures hold a clone of the same
    /// `Arc`, so `edit_tab` can repoint an existing webview at a new origin without recreating it.
    policies: HashMap<String, Arc<Mutex<NavPolicy>>>,
    /// Key of the selected tab.
    active: String,
    /// Whether the shell has reported the exact stage rectangle at least once.
    has_bounds: bool,
    /// Most recent stage rectangle, re-applied whenever a webview is shown or created.
    bounds: Option<StageBounds>,
    /// True once `setup` has created every webview. Commands invoked by the shell can arrive
    /// while setup is still running (the shell webview loads concurrently), so anything that
    /// touches webviews waits for this flag; setup finishes the pending layout/reveal itself.
    ready: bool,
    /// Keys of webviews that have fired `PageLoadEvent::Finished` for their current page.
    loaded: HashSet<String>,
    /// True while a shell modal (add / edit / remove dialog) covers the window: remote webviews
    /// stay hidden so they cannot sit on top of the dialog.
    overlay: bool,
    /// Persisted user options shown on the Settings tab.
    settings: Settings,
    /// Label currently revealed on the stage (`Some(SETTINGS_KEY)` = remote pages hidden). Lets
    /// `reveal_active` skip the whole show / repaint / hide-others / focus dance when nothing
    /// about visibility actually changed (re-clicking a tab, resize ticks, overlay close).
    revealed: Option<String>,
}

impl HubStateInner {
    /// All remote webview labels in sidebar order. The Settings tab is shell UI and has no
    /// webview, so it is excluded from every webview operation.
    fn labels(&self) -> Vec<String> {
        self.tabs
            .iter()
            .filter(|tab| tab.kind != SETTINGS_KEY)
            .map(|tab| tab.key.clone())
            .collect()
    }

    fn has_tab(&self, key: &str) -> bool {
        self.tabs.iter().any(|tab| tab.key == key)
    }
}

/// Shared state managed by Tauri.
#[derive(Default)]
struct HubState {
    inner: Mutex<HubStateInner>,
}

impl HubState {
    fn lock(&self) -> Result<std::sync::MutexGuard<'_, HubStateInner>, String> {
        self.inner
            .lock()
            .map_err(|_| "hub state is unavailable".to_string())
    }
}

// -------------------------------------------------------------------------------------------------
// Settings persistence
// -------------------------------------------------------------------------------------------------

fn config_path(app: &AppHandle) -> Option<PathBuf> {
    app.path()
        .app_config_dir()
        .ok()
        .map(|dir| dir.join("tabs.json"))
}

fn load_config(app: &AppHandle) -> StoredConfig {
    let Some(path) = config_path(app) else {
        return StoredConfig::default();
    };
    let Ok(raw) = fs::read_to_string(&path) else {
        return StoredConfig::default();
    };
    // Tolerate a UTF-8 BOM (some editors add one); serde_json does not skip it on its own.
    let raw = raw.trim_start_matches('\u{feff}');
    match serde_json::from_str(raw) {
        Ok(config) => config,
        Err(error) => {
            eprintln!(
                "[peripheral-hub] ignoring unreadable settings at {}: {error}",
                path.display()
            );
            StoredConfig::default()
        }
    }
}

fn write_config(app: &AppHandle, snapshot: &StoredConfig) {
    let Some(path) = config_path(app) else {
        return;
    };
    if let Some(dir) = path.parent() {
        let _ = fs::create_dir_all(dir);
    }
    match serde_json::to_string_pretty(snapshot) {
        Ok(mut json) => {
            json.push('\n');
            // Write to a sibling temp file and rename over tabs.json so a crash or power loss
            // mid-write cannot leave a truncated settings file behind.
            let tmp = path.with_extension("json.tmp");
            if let Err(error) = fs::write(&tmp, &json).and_then(|_| fs::rename(&tmp, &path)) {
                let _ = fs::remove_file(&tmp);
                eprintln!(
                    "[peripheral-hub] could not save {}: {error}",
                    path.display()
                );
            }
        }
        Err(error) => eprintln!("[peripheral-hub] could not encode settings: {error}"),
    }
}

/// Snapshots the current tabs, built-in overrides and active key to disk.
fn persist(app: &AppHandle, state: &HubState) {
    let snapshot = {
        let Ok(inner) = state.lock() else {
            return;
        };
        let mut overrides = StoredOverrides::default();
        for tab in &inner.tabs {
            if !tab.removable && tab.modified {
                if let Some(slot) = overrides.slot_mut(&tab.key) {
                    *slot = Some(StoredOverride {
                        title: tab.title.clone(),
                        url: tab.url.clone(),
                    });
                }
            }
        }
        StoredConfig {
            tabs: inner
                .tabs
                .iter()
                .filter(|tab| tab.removable)
                .map(|tab| StoredTab {
                    key: tab.key.clone(),
                    title: tab.title.clone(),
                    url: tab.url.clone(),
                })
                .collect(),
            overrides,
            active: inner.active.clone(),
            settings: inner.settings.clone(),
        }
    };
    write_config(app, &snapshot);
}

// -------------------------------------------------------------------------------------------------
// URL helpers
// -------------------------------------------------------------------------------------------------

/// Turns user input into an `http(s)` URL. Bare hosts default to `https://`.
fn normalize_url(raw: &str) -> Result<Url, String> {
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return Err("Enter a link.".to_string());
    }
    let candidate = if trimmed.contains("://") {
        trimmed.to_string()
    } else {
        format!("https://{trimmed}")
    };
    let url = Url::parse(&candidate).map_err(|_| "That doesn't look like a valid link.".to_string())?;
    if !matches!(url.scheme(), "http" | "https") {
        return Err("Only http:// and https:// links are supported.".to_string());
    }
    if url.host_str().is_none() {
        return Err("The link needs a host name.".to_string());
    }
    if !url.username().is_empty() || url.password().is_some() {
        return Err("Links with a username or password are not supported.".to_string());
    }
    Ok(url)
}

/// Cleans a user-entered title; falls back to `fallback` when nothing usable is left.
fn clean_title(raw: &str, fallback: &str) -> String {
    let cleaned: String = raw
        .trim()
        .chars()
        .filter(|c| !c.is_control())
        .take(MAX_TITLE_CHARS)
        .collect();
    let cleaned = cleaned.trim();
    if cleaned.is_empty() {
        fallback.to_string()
    } else {
        cleaned.to_string()
    }
}

/// Whether `url` is an ordinary web link that is safe to hand to the system browser.
fn is_browser_url(url: &Url) -> bool {
    matches!(url.scheme(), "http" | "https") && url.host_str().is_some()
}

/// Opens `url` in the user's default browser. Uses the opener crate's Rust API directly; the
/// opener Tauri plugin is not registered, so no IPC commands are exposed by this.
fn open_in_browser(url: &str) {
    if let Err(error) = tauri_plugin_opener::open_url(url, None::<&str>) {
        eprintln!("[peripheral-hub] could not open {url} in the system browser: {error}");
    }
}

// -------------------------------------------------------------------------------------------------
// Commands (callable only by the local shell webview)
// -------------------------------------------------------------------------------------------------

/// Returns every tab (built-ins + custom links + Settings), the persisted active tab, the user
/// settings, and the live autostart state.
#[tauri::command]
fn list_tabs(
    app: AppHandle,
    state: State<'_, HubState>,
    webview: Webview,
) -> Result<Snapshot, String> {
    ensure_shell(&webview)?;
    let inner = state.lock()?;
    let active = if inner.has_tab(&inner.active) {
        inner.active.clone()
    } else {
        MOUSE_KEY.to_string()
    };
    Ok(Snapshot {
        tabs: inner.tabs.clone(),
        active,
        settings: inner.settings.clone(),
        autostart_enabled: app.autolaunch().is_enabled().unwrap_or(false),
    })
}

/// Selects a tab: records it, persists the choice, and (once the stage geometry is known and no
/// shell dialog is open) shows and focuses the matching webview while hiding all others.
/// Returns whether that page has already fired `PageLoadEvent::Finished`, so the shell can
/// dismiss its loading overlay immediately even if the event fired before it was listening.
#[tauri::command]
fn show_tab(
    tab: String,
    webview: Webview,
    app: AppHandle,
    state: State<'_, HubState>,
) -> Result<bool, String> {
    ensure_shell(&webview)?;

    let (loaded, ready, changed) = {
        let mut inner = state.lock()?;
        if !inner.has_tab(&tab) {
            return Err(format!("unknown tab `{tab}`"));
        }
        let changed = inner.active != tab;
        inner.active = tab.clone();
        // The Settings tab is the local shell itself, always "ready"; remote tabs report their
        // recorded PageLoadEvent::Finished state.
        let loaded = tab == SETTINGS_KEY || inner.loaded.contains(&tab);
        (loaded, inner.ready && inner.has_bounds && !inner.overlay, changed)
    };

    // Optimization: re-selecting the visible tab must not rewrite tabs.json.
    if changed {
        persist(&app, &state);
    }

    if ready {
        reveal_active(&app, &tab)?;
    }

    // OpenMouse needs the bundled Bridge helper. `start` is a cheap no-op while our Bridge is
    // still alive (or an external one is listening), and restarts ours if it exited/crashed.
    // Sync commands run on the UI thread, and `start` does a 200 ms port probe plus file IO, so
    // it is moved to a worker; setup already started the Bridge once at launch.
    if tab == LOGITECH_KEY {
        let handle = app.clone();
        tauri::async_runtime::spawn(async move {
            handle.state::<BridgeProcess>().start(&handle);
        });
    }

    Ok(loaded)
}

/// Moves/resizes every remote webview onto the stage rectangle reported by the shell, then
/// reveals the active tab (unless a shell dialog is open).
///
/// NOTE: the state lock is released before touching any webview, because showing, hiding and
/// positioning dispatch to the UI thread and a page-load callback running there may need the
/// same lock.
#[tauri::command]
fn layout_webviews(
    x: f64,
    y: f64,
    width: f64,
    height: f64,
    webview: Webview,
    app: AppHandle,
    state: State<'_, HubState>,
) -> Result<(), String> {
    ensure_shell(&webview)?;

    if ![x, y, width, height].iter().all(|value| value.is_finite()) {
        return Err("layout values must be finite numbers".to_string());
    }

    // Minimised or not laid out yet: keep the previous geometry instead of asking WebView2
    // for a zero-sized controller.
    if width < 1.0 || height < 1.0 {
        return Ok(());
    }

    let bounds = StageBounds {
        position: LogicalPosition::new(x.max(0.0), y.max(0.0)),
        size: LogicalSize::new(width, height),
    };
    let (labels, active, ready) = {
        let mut inner = state.lock()?;
        inner.bounds = Some(bounds);
        inner.has_bounds = true;
        (inner.labels(), inner.active.clone(), inner.ready)
    };

    // The shell can report its stage size before `setup` has finished creating the webviews.
    // The bounds are recorded above; setup applies them and reveals the active tab.
    if !ready {
        return Ok(());
    }

    apply_bounds_to_labels(&app, &labels, bounds)?;
    reveal_active(&app, &active)
}

/// Shows or hides the remote webviews so a modal shell dialog is never covered by a native
/// webview. Called with `true` when an add/edit/remove dialog opens and `false` when it closes.
#[tauri::command]
fn set_overlay(
    visible: bool,
    webview: Webview,
    app: AppHandle,
    state: State<'_, HubState>,
) -> Result<(), String> {
    ensure_shell(&webview)?;

    let (labels, active) = {
        let mut inner = state.lock()?;
        inner.overlay = visible;
        (inner.labels(), inner.active.clone())
    };

    if visible {
        for label in &labels {
            if let Some(view) = app.get_webview(label) {
                let _ = view.hide();
            }
        }
        // Nothing is revealed while the dialog covers the stage.
        forget_revealed(&app);
    } else {
        reveal_active(&app, &active)?;
    }

    Ok(())
}

/// Adds a custom link as a new tab and persists it.
///
/// Async on purpose: `Window::add_child` deadlocks on Windows when called from a synchronous
/// command (which runs on the main thread), so creation must happen from a worker thread.
#[tauri::command]
async fn add_tab(
    title: String,
    url: String,
    webview: Webview,
    app: AppHandle,
    state: State<'_, HubState>,
) -> Result<TabInfo, String> {
    ensure_shell(&webview)?;

    let parsed = normalize_url(&url)?;
    let fallback = parsed.host_str().unwrap_or("Custom link");
    let title = clean_title(&title, fallback);
    let url_string = parsed.as_str().to_string();
    let brand = parsed.host_str().unwrap_or_default().to_string();

    let (key, bounds) = {
        let inner = state.lock()?;
        if !inner.ready {
            return Err("Peripheral Hub is still starting. Try again in a moment.".to_string());
        }
        let custom_count = inner.tabs.iter().filter(|tab| tab.removable).count();
        if custom_count >= MAX_CUSTOM_TABS {
            return Err(format!("You can keep up to {MAX_CUSTOM_TABS} custom links."));
        }
        if inner.tabs.iter().any(|tab| tab.url == url_string) {
            return Err("That link is already in your sidebar.".to_string());
        }
        let used: HashSet<String> = inner.tabs.iter().map(|tab| tab.key.clone()).collect();
        let key = next_custom_key(&used);
        let bounds = inner.bounds.unwrap_or(StageBounds {
            position: LogicalPosition::new(SIDEBAR_WIDTH, 0.0),
            size: LogicalSize::new(INITIAL_WIDTH - SIDEBAR_WIDTH, INITIAL_HEIGHT),
        });
        (key, bounds)
    };

    let info = TabInfo {
        key: key.clone(),
        title,
        brand,
        url: url_string,
        kind: "custom".to_string(),
        removable: true,
        modified: false,
    };

    let policy = Arc::new(Mutex::new(NavPolicy::for_url(&parsed)));
    let window = app
        .get_window(WINDOW_LABEL)
        .ok_or_else(|| "the main window is not available".to_string())?;
    let builder = remote_builder(&app, &key, parsed, Arc::clone(&policy));
    let view = window
        .add_child(builder, bounds.position, bounds.size)
        .map_err(|error| format!("could not create the tab: {error}"))?;
    // Start hidden so the new tab never flashes over the current page until it is selected.
    let _ = view.hide();
    let _ = apply_bounds(&view, &key, bounds);

    {
        let mut inner = state.lock()?;
        // Insert before the trailing Settings tab so Settings always stays last.
        let insert_at = inner
            .tabs
            .iter()
            .position(|tab| tab.key == SETTINGS_KEY)
            .unwrap_or(inner.tabs.len());
        inner.tabs.insert(insert_at, info.clone());
        inner.policies.insert(key, policy);
    }
    persist(&app, &state);

    Ok(info)
}

/// Edits any tab's name and/or URL (built-in or custom) and persists the change.
/// When the URL changes the webview's navigation policy is repointed to the new origin, its
/// loaded flag is cleared, and the page is navigated to the new URL.
#[tauri::command]
fn edit_tab(
    key: String,
    title: String,
    url: String,
    webview: Webview,
    app: AppHandle,
    state: State<'_, HubState>,
) -> Result<TabInfo, String> {
    ensure_shell(&webview)?;
    if key == SETTINGS_KEY {
        return Err("The Settings tab is part of the hub shell and cannot be edited.".to_string());
    }

    let parsed = normalize_url(&url)?;
    let url_string = parsed.as_str().to_string();

    let (updated, url_changed, active) = {
        let mut inner = state.lock()?;
        if !inner.ready {
            return Err("Peripheral Hub is still starting. Try again in a moment.".to_string());
        }
        let Some(index) = inner.tabs.iter().position(|tab| tab.key == key) else {
            return Err(format!("unknown tab `{key}`"));
        };
        let old = inner.tabs[index].clone();
        // Built-in tabs may share a default service, so only reject duplicates that involve a
        // user-added link: adding/editing a custom link onto an existing URL, or pointing a
        // built-in at a custom link's URL.
        if inner
            .tabs
            .iter()
            .any(|tab| tab.key != key && tab.url == url_string && (old.removable || tab.removable))
        {
            return Err("That link is already in your sidebar.".to_string());
        }
        let host = parsed.host_str().unwrap_or("Custom link").to_string();
        let cleaned = clean_title(&title, "");

        let (title, brand, modified) = if old.removable {
            let title = if cleaned.is_empty() { host.clone() } else { cleaned };
            (title, host, false)
        } else {
            let def_title = default_title(&old.key);
            let def_url = default_url(&old.key);
            let def_brand = default_brand(&old.key);
            let title = if cleaned.is_empty() {
                def_title.to_string()
            } else {
                cleaned
            };
            if url_string == def_url && title == def_title {
                (title, def_brand.to_string(), false)
            } else {
                let brand = if url_string == def_url {
                    def_brand.to_string()
                } else {
                    host
                };
                (title, brand, true)
            }
        };

        let updated = TabInfo {
            key: key.clone(),
            title,
            brand,
            url: url_string.clone(),
            kind: old.kind.clone(),
            removable: old.removable,
            modified,
        };
        let url_changed = old.url != url_string;

        if url_changed {
            inner.loaded.remove(&key);
            if let Some(slot) = inner.policies.get(&key) {
                if let Ok(mut policy) = slot.lock() {
                    *policy = NavPolicy::for_url(&parsed);
                }
            }
        }
        inner.tabs[index] = updated.clone();
        (updated, url_changed, inner.active == key)
    };

    persist(&app, &state);

    if url_changed {
        let view = app
            .get_webview(&key)
            .ok_or_else(|| format!("webview `{key}` is not available"))?;
        view.navigate(parsed)
            .map_err(|error| format!("could not open the new link: {error}"))?;
        if active {
            // Make sure the edited page is on screen and focused (no-op while a dialog is open).
            let _ = reveal_active(&app, &key);
        }
    }

    Ok(updated)
}

/// Removes a custom tab, closes its webview, and returns the tab key that should now be active.
/// Async for the same reason as [`add_tab`]: closing dispatches to the UI thread.
#[tauri::command]
async fn remove_tab(
    key: String,
    webview: Webview,
    app: AppHandle,
    state: State<'_, HubState>,
) -> Result<String, String> {
    ensure_shell(&webview)?;

    let (new_active, was_active) = {
        let mut inner = state.lock()?;
        if !inner.ready {
            return Err("Peripheral Hub is still starting. Try again in a moment.".to_string());
        }
        let Some(position) = inner.tabs.iter().position(|tab| tab.key == key) else {
            return Err("That tab no longer exists.".to_string());
        };
        if !inner.tabs[position].removable {
            return Err("Built-in tabs cannot be removed.".to_string());
        }
        inner.tabs.remove(position);
        inner.policies.remove(&key);
        inner.loaded.remove(&key);
        let was_active = inner.active == key;
        if was_active {
            inner.active = MOUSE_KEY.to_string();
        }
        (inner.active.clone(), was_active)
    };

    // Reveal the fallback first so the stage never flashes the placeholder behind a torn-down
    // webview. (`reveal_active` is a no-op while the confirm dialog keeps the overlay up.)
    if was_active {
        let _ = reveal_active(&app, MOUSE_KEY);
    }
    if let Some(view) = app.get_webview(&key) {
        let _ = view.close();
    }
    // The closed controller may have been the revealed one.
    forget_revealed(&app);

    persist(&app, &state);
    Ok(new_active)
}

/// Reloads the page of a tab (useful when a hub got stuck offline). Clears its loaded flag so
/// the shell shows the loading overlay until the page finishes loading again.
#[tauri::command]
fn reload_tab(
    key: String,
    webview: Webview,
    app: AppHandle,
    state: State<'_, HubState>,
) -> Result<(), String> {
    ensure_shell(&webview)?;
    if key == SETTINGS_KEY {
        return Err("Settings is drawn by the hub itself; it has no page to reload.".to_string());
    }

    let active = {
        let mut inner = state.lock()?;
        if !inner.ready {
            return Err("Peripheral Hub is still starting. Try again in a moment.".to_string());
        }
        if !inner.has_tab(&key) {
            return Err(format!("unknown tab `{key}`"));
        }
        inner.loaded.remove(&key);
        inner.active.clone()
    };

    let view = app
        .get_webview(&key)
        .ok_or_else(|| format!("webview `{key}` is not available"))?;
    view.reload()
        .map_err(|error| format!("failed to reload `{key}`: {error}"))?;
    if key == LOGITECH_KEY {
        // Same reason as in `show_tab`: keep the port probe off the UI thread.
        let handle = app.clone();
        tauri::async_runtime::spawn(async move {
            handle.state::<BridgeProcess>().start(&handle);
        });
    }
    if active == key {
        let _ = view.set_focus();
    }
    Ok(())
}

/// Saves the Settings tab switches. `close_to_tray` and `theme` are persisted in `tabs.json`;
/// when `autostart` is Some the plugin additionally registers/removes the Windows sign-in entry,
/// and a failure surfaces to the shell so it can revert the toggle.
#[tauri::command]
fn save_settings(
    close_to_tray: bool,
    autostart: Option<bool>,
    theme: Option<String>,
    webview: Webview,
    app: AppHandle,
    state: State<'_, HubState>,
) -> Result<(), String> {
    ensure_shell(&webview)?;

    if let Some(enabled) = autostart {
        let autolaunch = app.autolaunch();
        let result = if enabled {
            autolaunch.enable()
        } else {
            autolaunch.disable()
        };
        result.map_err(|error| format!("could not change the sign-in option: {error}"))?;
    }

    if let Some(theme) = theme.as_deref() {
        if !THEMES.contains(&theme) {
            return Err(format!("unknown theme `{theme}`"));
        }
    }

    {
        let mut inner = state.lock()?;
        inner.settings.close_to_tray = close_to_tray;
        if let Some(theme) = theme {
            inner.settings.theme = theme;
        }
    }
    persist(&app, &state);
    Ok(())
}

/// Checks the GitHub release feed for a newer signed version. Returns `None` when the hub is
/// already current, and the release notes when an update is available.
#[tauri::command]
async fn check_update(app: AppHandle, webview: Webview) -> Result<Option<UpdateInfo>, String> {
    ensure_shell(&webview)?;
    let updater = app.updater().map_err(|error| error.to_string())?;
    let update = updater
        .check()
        .await
        .map_err(|error| format!("update check failed: {error}"))?;
    Ok(update.map(|update| UpdateInfo {
        current_version: update.current_version.clone(),
        version: update.version.clone(),
        date: update.date.map(|date| date.to_string()),
        notes: update.body.clone().unwrap_or_default(),
    }))
}

/// Downloads the signed update, verifies its minisign signature, and launches the NSIS installer
/// (basic UI mode, see `plugins.updater.windows` in tauri.conf.json) with the restart flag.
/// Progress is mirrored to the shell as `hub-update-progress` events. On success this call never
/// returns: the plugin exits the process itself once the installer is running — the Job Object
/// then takes the bundled Bridge down with the hub, and the installer restarts the app.
#[tauri::command]
async fn install_update(app: AppHandle, webview: Webview) -> Result<(), String> {
    ensure_shell(&webview)?;
    let updater = app.updater().map_err(|error| error.to_string())?;
    let update = updater
        .check()
        .await
        .map_err(|error| format!("update check failed: {error}"))?
        .ok_or_else(|| "no update is available".to_string())?;

    let handle = app.clone();
    update
        .download_and_install(
            move |received, total| {
                let percent = match total {
                    Some(total) if total > 0 => {
                        (received as f64 / total as f64 * 100.0).clamp(0.0, 100.0).round() as usize
                    }
                    _ => 0,
                };
                let _ = handle.emit_to(
                    EventTarget::webview(SHELL_LABEL),
                    "hub-update-progress",
                    percent,
                );
            },
            || {},
        )
        .await
        .map_err(|error| format!("update failed: {error}"))?;
    Ok(())
}

/// Whether OpenMouse Bridge is listening on its loopback port (Settings tab status dot).
#[tauri::command]
fn bridge_status(webview: Webview) -> Result<bool, String> {
    ensure_shell(&webview)?;
    Ok(bridge::bridge_is_listening())
}

// -------------------------------------------------------------------------------------------------
// Helpers
// -------------------------------------------------------------------------------------------------

/// Defence in depth: only the local shell may drive the layout. (Remote pages are already
/// rejected by the ACL because they run on remote origins and no capability lists them.)
fn ensure_shell(webview: &Webview) -> Result<(), String> {
    if webview.label() == SHELL_LABEL {
        Ok(())
    } else {
        Err("this command is only available to the local hub shell".to_string())
    }
}

/// Shows and focuses the webview for `key`, then hides every other remote webview, so with any
/// number of tabs only the active page is ever visible. A no-op while a shell dialog is open.
/// If `key` is already the revealed page (resize ticks, re-clicks, overlay close), only its
/// bounds are refreshed instead of replaying the whole controller round trip.
fn reveal_active(app: &AppHandle, key: &str) -> Result<(), String> {
    let (labels, bounds, overlay, ready, already) = {
        let state = app.state::<HubState>();
        let inner = state.lock()?;
        (
            inner.labels(),
            inner.bounds,
            inner.overlay,
            inner.ready,
            inner.revealed.as_deref() == Some(key),
        )
    };

    // Before setup has finished creating every webview there is nothing safe to show yet;
    // setup reveals the active tab itself once it is ready. Dialogs keep everything hidden.
    if overlay || !ready {
        return Ok(());
    }

    // The Settings tab is drawn by the local shell webview: hide every remote page so the
    // stage's own content shows through, then hand focus back to the shell.
    if key == SETTINGS_KEY {
        if already {
            return Ok(());
        }
        for label in &labels {
            if let Some(view) = app.get_webview(label) {
                let _ = view.hide();
            }
        }
        if let Some(shell) = app.get_webview(SHELL_LABEL) {
            let _ = shell.set_focus();
        }
        mark_revealed(app, key);
        return Ok(());
    }

    if !labels.iter().any(|label| label == key) {
        return Err(format!("unknown tab `{key}`"));
    }

    let show_view = app
        .get_webview(key)
        .ok_or_else(|| format!("webview `{key}` is not available"))?;

    if already {
        // Same page, new rectangle: a plain bounds update is all WebView2 needs.
        if let Some(bounds) = bounds {
            apply_bounds(&show_view, key, bounds)?;
        }
        return Ok(());
    }

    // Size the controller while it is still hidden so WebView2 has the right layout before it
    // is shown, then show it, then force a real size change + focus.
    if let Some(bounds) = bounds {
        apply_bounds(&show_view, key, bounds)?;
    }
    show_view
        .show()
        .map_err(|error| format!("failed to show `{key}`: {error}"))?;
    if let Some(bounds) = bounds {
        force_repaint(&show_view, key, bounds)?;
    }

    // These calls are handled back-to-back on the UI thread within a single command, so the
    // incoming page is already visible before the outgoing ones are hidden: the stage never
    // flashes the placeholder between tabs.
    for label in labels.iter().filter(|label| label.as_str() != key) {
        if let Some(view) = app.get_webview(label) {
            view.hide()
                .map_err(|error| format!("failed to hide `{label}`: {error}"))?;
        }
    }
    show_view
        .set_focus()
        .map_err(|error| format!("failed to focus `{key}`: {error}"))?;

    mark_revealed(app, key);
    Ok(())
}

/// Records which page is currently revealed (see `HubStateInner::revealed`).
fn mark_revealed(app: &AppHandle, key: &str) {
    let state = app.state::<HubState>();
    let Ok(mut inner) = state.lock() else {
        return;
    };
    inner.revealed = Some(key.to_string());
}

/// Invalidates the revealed-page cache (something hid or destroyed the visible webview outside
/// `reveal_active`, so the next reveal must take the full path).
fn forget_revealed(app: &AppHandle) {
    let state = app.state::<HubState>();
    let Ok(mut inner) = state.lock() else {
        return;
    };
    inner.revealed = None;
}

/// Sets both position and size on a webview, turning Tauri errors into readable messages.
fn apply_bounds(view: &Webview, label: &str, bounds: StageBounds) -> Result<(), String> {
    view.set_position(bounds.position)
        .map_err(|error| format!("failed to position `{label}`: {error}"))?;
    view.set_size(bounds.size)
        .map_err(|error| format!("failed to size `{label}`: {error}"))?;
    Ok(())
}

/// Forces WebView2 to lay out and paint a controller. A controller that was hidden while its
/// page loaded (or was shown before its first paint) can keep a blank surface after `show()`
/// until its bounds actually change; setting the same bounds again is a no-op, so nudge the
/// width by 1px and restore it. Both calls are handled in one UI-thread dispatch, so the
/// 1px state is never painted.
fn force_repaint(view: &Webview, label: &str, bounds: StageBounds) -> Result<(), String> {
    let nudged = LogicalSize::new(bounds.size.width + 1.0, bounds.size.height);
    view.set_size(nudged)
        .map_err(|error| format!("failed to lay out `{label}`: {error}"))?;
    view.set_size(bounds.size)
        .map_err(|error| format!("failed to size `{label}`: {error}"))?;
    view.set_position(bounds.position)
        .map_err(|error| format!("failed to position `{label}`: {error}"))?;
    Ok(())
}

fn apply_bounds_to_labels(app: &AppHandle, labels: &[String], bounds: StageBounds) -> Result<(), String> {
    for label in labels {
        let view = app
            .get_webview(label)
            .ok_or_else(|| format!("webview `{label}` is not available"))?;
        apply_bounds(&view, label, bounds)?;
    }
    Ok(())
}

/// Estimates the stage rectangle from the window's logical size using the same sidebar
/// widths as `src/styles.css`. Used at creation time; the shell's measured
/// `layout_webviews` report replaces it with the exact pixel rectangle.
fn initial_stage_bounds(window_width: f64, window_height: f64) -> StageBounds {
    let sidebar = if window_width <= COMPACT_MAX_WIDTH {
        SIDEBAR_WIDTH_COMPACT
    } else {
        SIDEBAR_WIDTH
    };
    StageBounds {
        position: LogicalPosition::new(sidebar, 0.0),
        size: LogicalSize::new((window_width - sidebar).max(1.0), window_height.max(1.0)),
    }
}

/// Returns the latest known stage rectangle, used while creating webviews (the shell may
/// already have reported measurements while setup is still running).
fn current_stage_bounds(app: &AppHandle, fallback: StageBounds) -> StageBounds {
    let state = app.state::<HubState>();
    state
        .lock()
        .ok()
        .and_then(|inner| inner.bounds)
        .unwrap_or(fallback)
}

/// Builds the webview for one remote page, locked down to the origin in `policy`. The policy
/// is shared with [`HubStateInner::policies`] so it can be updated when the tab's URL is edited.
fn remote_builder(
    app: &AppHandle,
    label: &str,
    url: Url,
    policy: Arc<Mutex<NavPolicy>>,
) -> WebviewBuilder<Wry> {
    let nav_policy = Arc::clone(&policy);
    let load_policy = Arc::clone(&policy);
    let win_policy = policy;
    let win_app = app.clone();
    let win_label = label.to_string();

    // Newly created pages are born with the active theme's background color (see
    // `background_for_theme`), so switching tabs on a themed hub never flashes slate.
    let background = app
        .state::<HubState>()
        .lock()
        .ok()
        .map(|inner| background_for_theme(&inner.settings.theme))
        .unwrap_or(BACKGROUND);

    let builder = WebviewBuilder::new(label.to_string(), WebviewUrl::External(url))
        .background_color(background)
        // Remote webviews must never steal startup focus; `reveal_active` focuses deliberately.
        .focused(false)
        // Let the vendor pages use native HTML5 drag & drop instead of Tauri's file-drop hook.
        .disable_drag_drop_handler();
    // Open Headset Control Panel throws an INVALID_ARGUMENT toast on G733 firmware that rejects
    // hardware equalizer writes; suppress that known error and disable the EQ page with a note.
    // OpenMouse Control stages every device change behind an "Apply changes" bar; auto-click it.
    // Both scripts gate themselves on their page's origin, so an edited tab URL disables them.
    let builder = match label {
        HEADSET_KEY => builder.initialization_script(HEADSET_COMPAT_SCRIPT),
        LOGITECH_KEY => builder.initialization_script(OPENMOUSE_COMPAT_SCRIPT),
        _ => builder,
    };
    builder
        // `PageLoadEvent::Finished` is our reliable "page is ready" signal. Record it for
        // `show_tab`, repaint the page if it is the visible one, and notify the shell.
        .on_page_load(move |webview, payload| {
            if payload.event() != PageLoadEvent::Finished {
                return;
            }
            // `edit_tab` repoints the shared policy before navigating; a Finished event from a
            // load of the previous URL that was still in flight must not mark the new page as
            // loaded (that would dismiss the overlay over a blank view).
            let on_current_origin = load_policy
                .lock()
                .map(|policy| policy.allows(payload.url()))
                .unwrap_or(false);
            if !on_current_origin {
                return;
            }
            let key = webview.label().to_string();
            let app = webview.app_handle();
            let Some(state) = app.try_state::<HubState>() else {
                return;
            };
            let show_now = match state.lock() {
                Ok(mut inner) => {
                    if !inner.has_tab(&key) {
                        return;
                    }
                    inner.loaded.insert(key.clone());
                    (inner.ready && inner.active == key && !inner.overlay)
                        .then_some(inner.bounds)
                        .flatten()
                }
                Err(_) => return,
            };
            if let Some(bounds) = show_now {
                // The page may have finished loading while the webview was hidden (or shown
                // before its first paint), in which case WebView2 can sit on a blank surface
                // until its bounds change. Re-show, force a repaint and re-focus now that real
                // content is available, before telling the shell to dismiss its overlay.
                let _ = webview.show();
                let _ = force_repaint(&webview, &key, bounds);
                let _ = webview.set_focus();
            }
            let _ = app.emit_to(EventTarget::webview(SHELL_LABEL), "hub-page-load", key);
        })
        .on_navigation(move |url| {
            let allowed = nav_policy
                .lock()
                .map(|policy| policy.allows(url))
                .unwrap_or(false);
            if allowed {
                return true;
            }
            // Any other web link (firmware portal, manual, legacy hub, ...) leaves the app and
            // opens in the user's default browser. Non-http(s) schemes are simply blocked.
            if is_browser_url(url) {
                open_in_browser(url.as_str());
            }
            false
        })
        .on_new_window(move |url, _features| {
            // `window.open(...)` / `target="_blank"` never spawns extra in-app webviews.
            // Same-origin targets (e.g. a help page on the same hub) navigate this webview;
            // other http(s) URLs go to the system browser; everything else is denied.
            let allowed = win_policy
                .lock()
                .map(|policy| policy.allows(&url))
                .unwrap_or(false);
            if allowed {
                if let Some(view) = win_app.get_webview(&win_label) {
                    let _ = view.navigate(url);
                    let _ = view.set_focus();
                }
            } else if is_browser_url(&url) {
                open_in_browser(url.as_str());
            }
            NewWindowResponse::Deny
        })
        .on_permission_request(|_webview, kind| {
            // WebView2 permission requests only (microphone, camera, geolocation, notifications,
            // MIDI, sensors, local fonts, file-system access, ...). WebHID is NOT part of this
            // list: Chromium/WebView2 shows its own native device chooser for
            // `navigator.hid.requestDevice()` and never asks Tauri about it.
            match kind {
                // Useful for pasting values into config fields and for UI sound feedback.
                PermissionKind::ClipboardRead | PermissionKind::Autoplay => {
                    PermissionResponse::Allow
                }
                // Everything else is denied outright instead of prompting.
                _ => PermissionResponse::Deny,
            }
        })
}

// -------------------------------------------------------------------------------------------------
// Application entry point
// -------------------------------------------------------------------------------------------------

/// Restores the hub window after close-to-tray hid it (tray click, tray menu, second launch).
fn show_main_window(app: &AppHandle) {
    let Some(window) = app.get_window(WINDOW_LABEL) else {
        return;
    };
    let _ = window.unminimize();
    let _ = window.show();
    let _ = window.set_focus();
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        let _ = tray.set_tooltip(Some("Peripheral Hub"));
    }
    // Child controllers can go stale across a hide/show cycle; force a real re-reveal so the
    // active page repaints immediately instead of sitting blank until the next tab switch.
    forget_revealed(app);
    let active = {
        let state = app.state::<HubState>();
        state
            .lock()
            .ok()
            .map(|inner| inner.active.clone())
            .unwrap_or_default()
    };
    if !active.is_empty() {
        let _ = reveal_active(app, &active);
    }
}

/// Creates the system tray icon. Left click restores the window; the menu offers Open and
/// Quit. Quit goes through `app.exit`, which still runs the RunEvent handler that stops the
/// bundled OpenMouse Bridge.
fn build_tray(app: &AppHandle) -> tauri::Result<()> {
    use tauri::menu::{Menu, MenuItem};
    use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};

    let open = MenuItem::with_id(app, TRAY_SHOW_ID, "Open Peripheral Hub", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, TRAY_QUIT_ID, "Quit Peripheral Hub", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&open, &quit])?;

    TrayIconBuilder::with_id(TRAY_ID)
        .menu(&menu)
        // A left click restores the window; the menu stays on right click.
        .show_menu_on_left_click(false)
        .tooltip("Peripheral Hub")
        .icon(tauri::include_image!("icons/32x32.png"))
        .on_menu_event(|app, event| match event.id.as_ref() {
            TRAY_SHOW_ID => show_main_window(app),
            TRAY_QUIT_ID => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show_main_window(tray.app_handle());
            }
        })
        .build(app)?;
    Ok(())
}

/// Builds and runs the Tauri application.
///
/// # Panics
///
/// Panics if the Tauri runtime cannot be started (for example when WebView2 is missing).
pub fn run() {
    let app = tauri::Builder::default()
        .manage(HubState::default())
        .manage(BridgeProcess::default())
        // With close-to-tray the hub regularly runs with a hidden window; a second launch of
        // the shortcut must restore that window instead of starting a second hub.
        .plugin(tauri_plugin_single_instance::init(|app, _argv, _cwd| {
            show_main_window(app);
        }))
        // Backs the "Open Peripheral Hub on sign-in" switch; its IPC commands stay unlisted in
        // the capability, so only the Rust-side ManagerExt calls below use it.
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        // In-app updates from the GitHub release feed. Only the two Rust-side commands below
        // touch it, so no webview (not even the shell) gets the plugin's own IPC commands.
        .plugin(tauri_plugin_updater::Builder::new().build())
        // Close button: hide to the tray instead of quitting, so the bundled OpenMouse Bridge
        // (and its profile auto-apply) keeps running. Tray → Quit is the real exit and still
        // stops the Bridge through the RunEvent handler.
        .on_window_event(|window, event| {
            if window.label() != WINDOW_LABEL {
                return;
            }
            if let WindowEvent::CloseRequested { api, .. } = event {
                let close_to_tray = window
                    .state::<HubState>()
                    .lock()
                    .map(|inner| inner.settings.close_to_tray)
                    .unwrap_or(false);
                if close_to_tray {
                    api.prevent_close();
                    let _ = window.hide();
                    // The stage contents count as hidden; the next restore must take the full
                    // reveal path so the active page repaints.
                    if let Ok(mut inner) = window.state::<HubState>().lock() {
                        inner.revealed = None;
                    }
                    // Point first-time users at where the window went.
                    if let Some(tray) = window.app_handle().tray_by_id(TRAY_ID) {
                        let _ = tray.set_tooltip(Some(
                            "Peripheral Hub is still running here — click the icon to restore it",
                        ));
                    }
                }
            }
        })
        .setup(|app| {
            let config = load_config(app.handle());
            let handle = app.handle().clone();

            // Create the tray before any window exists so the close handler can point at it.
            build_tray(app.handle())?;

            // Start the bundled OpenMouse Bridge before any remote webview exists, so the
            // OpenMouse page detects it on first load. Reuses a Bridge that is already running.
            app.state::<BridgeProcess>().start(app.handle());

            // Plan every tab, URL and navigation policy BEFORE the shell webview exists.
            // The shell starts loading as soon as it is added, and WebView2 pumps the Windows
            // message queue while later child webviews are created, so shell IPC (list_tabs,
            // show_tab, layout_webviews) can run re-entrantly from inside this closure.
            // Publishing the complete tab list up front means those calls see real tabs;
            // `ready` gates anything that touches webviews until they all exist.
            let mut planned: Vec<(TabInfo, Url, Arc<Mutex<NavPolicy>>)> = Vec::new();

            // Built-in tabs (with any saved name/URL overrides).
            for key in BUILTIN_KEYS {
                let saved = match key {
                    MOUSE_KEY => config.overrides.mouse.as_ref(),
                    KEYBOARD_KEY => config.overrides.keyboard.as_ref(),
                    // A customized standalone Razer tab from an older config becomes the merged
                    // OpenMouse tab unless the Logitech override already takes precedence.
                    LOGITECH_KEY => config
                        .overrides
                        .logitech
                        .as_ref()
                        .or(config.overrides.razer.as_ref()),
                    HEADSET_KEY => config.overrides.headset.as_ref(),
                    _ => None,
                };
                let info = builtin_tab(key, saved);
                let url = Url::parse(&info.url).expect("built-in tab URL must be valid");
                let policy = Arc::new(Mutex::new(NavPolicy::for_url(&url)));
                planned.push((info, url, policy));
            }

            // Saved custom links. Invalid entries are skipped (and dropped on the next save)
            // instead of preventing startup.
            let mut used: HashSet<String> = planned
                .iter()
                .map(|(info, _, _)| info.key.clone())
                .collect();
            let mut custom_count = 0usize;
            for stored in &config.tabs {
                if custom_count >= MAX_CUSTOM_TABS {
                    break;
                }
                let Ok(url) = normalize_url(&stored.url) else {
                    eprintln!(
                        "[peripheral-hub] dropping saved tab with an invalid link: {}",
                        stored.url
                    );
                    continue;
                };
                let key = if valid_custom_key(&stored.key) && !used.contains(&stored.key) {
                    stored.key.clone()
                } else {
                    next_custom_key(&used)
                };
                used.insert(key.clone());

                let fallback = url.host_str().unwrap_or("Custom link");
                let info = TabInfo {
                    key,
                    title: clean_title(&stored.title, fallback),
                    brand: url.host_str().unwrap_or_default().to_string(),
                    url: url.as_str().to_string(),
                    kind: "custom".to_string(),
                    removable: true,
                    modified: false,
                };
                let policy = Arc::new(Mutex::new(NavPolicy::for_url(&url)));
                planned.push((info, url, policy));
                custom_count += 1;
            }

            let active = if config.active == "razer" {
                // The standalone Razer tab was merged into the Logitech & Razer tab.
                LOGITECH_KEY.to_string()
            } else if config.active == SETTINGS_KEY || planned.iter().any(|(i, _, _)| i.key == config.active) {
                config.active
            } else {
                MOUSE_KEY.to_string()
            };

            // A plain window first; the webviews are added as children below so they can be
            // positioned independently (multiwebview). It stays hidden until they exist to
            // avoid a white/empty flash on startup.
            let startup_background = background_for_theme(&config.settings.theme);
            let window = tauri::Window::builder(app, WINDOW_LABEL)
                .title("Peripheral Hub")
                .inner_size(INITIAL_WIDTH, INITIAL_HEIGHT)
                .min_inner_size(MIN_WIDTH, MIN_HEIGHT)
                .center()
                .theme(Some(Theme::Dark))
                .background_color(startup_background)
                .visible(false)
                .build()?;

            let window_size = window.inner_size()?;
            let logical_size = window_size.to_logical::<f64>(window.scale_factor()?);
            let initial_bounds = initial_stage_bounds(logical_size.width, logical_size.height);

            // Publish tabs + policies before any webview can load. With `ready = false`, early
            // IPC calls only record state (active tab, measured stage bounds) and never try
            // to show or move webviews that do not exist yet.
            {
                let settings = config.settings.clone();
                let state = app.state::<HubState>();
                let mut inner = state.lock().map_err(std::io::Error::other)?;
                // Settings is local shell UI: it joins the sidebar list but never gets a
                // webview or a navigation policy (`labels()` skips it).
                let mut tabs: Vec<TabInfo> =
                    planned.iter().map(|(info, _, _)| info.clone()).collect();
                tabs.push(settings_tab());
                inner.tabs = tabs;
                inner.settings = settings;
                inner.policies = planned
                    .iter()
                    .map(|(info, _, policy)| (info.key.clone(), Arc::clone(policy)))
                    .collect();
                inner.active = active;
                inner.bounds = Some(initial_bounds);
                inner.ready = false;
            }

            // 1. Local shell (Vite UI): fills the whole client area and follows window resizes.
            window.add_child(
                WebviewBuilder::new(SHELL_LABEL, WebviewUrl::App("index.html".into()))
                    .auto_resize()
                    .background_color(startup_background)
                    .disable_drag_drop_handler(),
                PhysicalPosition::new(0, 0),
                PhysicalSize::new(window_size.width, window_size.height),
            )?;

            // 2. Remote webviews, created hidden at the latest known stage rectangle.
            //    `add_child` can dispatch the shell's early IPC, so re-read the bounds before
            //    each creation. A custom tab whose webview cannot be restored is dropped from
            //    the state again so labels and live webviews stay in sync.
            let mut dropped_custom = false;
            for (info, url, policy) in planned {
                let bounds = current_stage_bounds(&handle, initial_bounds);
                let builder = remote_builder(&handle, &info.key, url, Arc::clone(&policy));
                let view = match window.add_child(builder, bounds.position, bounds.size) {
                    Ok(view) => view,
                    Err(error) if info.removable => {
                        eprintln!(
                            "[peripheral-hub] could not restore tab `{}`: {error}",
                            info.title
                        );
                        let state = app.state::<HubState>();
                        if let Ok(mut inner) = state.lock() {
                            inner.tabs.retain(|tab| tab.key != info.key);
                            inner.policies.remove(&info.key);
                            inner.loaded.remove(&info.key);
                            if inner.active == info.key {
                                inner.active = MOUSE_KEY.to_string();
                            }
                        }
                        dropped_custom = true;
                        continue;
                    }
                    Err(error) => return Err(error.into()),
                };
                apply_bounds(&view, &info.key, bounds)
                    .map_err(|error| -> Box<dyn std::error::Error> { error.into() })?;
                view.hide()?;
            }

            // 3. Every webview exists now. Capture the latest stage bounds (the shell may
            //    already have reported its measured rectangle) and the active tab, then mark
            //    the state ready.
            let (labels, active, bounds, overlay) = {
                let state = app.state::<HubState>();
                let mut inner = state.lock().map_err(std::io::Error::other)?;
                inner.ready = true;
                (
                    inner.labels(),
                    inner.active.clone(),
                    inner.bounds.unwrap_or(initial_bounds),
                    inner.overlay,
                )
            };

            if dropped_custom {
                persist(&handle, &app.state::<HubState>());
            }

            window.show()?;
            window.set_focus()?;

            // Give every child the final (possibly shell-measured) rectangle while it is still
            // hidden, then show, repaint and focus the active webview. Doing this here is what
            // makes the first tab appear immediately instead of staying blank until the user
            // clicks another tab or reloads the page.
            apply_bounds_to_labels(&handle, &labels, bounds)
                .map_err(|error| -> Box<dyn std::error::Error> { error.into() })?;
            if !overlay {
                reveal_active(&handle, &active)
                    .map_err(|error| -> Box<dyn std::error::Error> { error.into() })?;
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            list_tabs,
            show_tab,
            layout_webviews,
            set_overlay,
            add_tab,
            edit_tab,
            remove_tab,
            reload_tab,
            save_settings,
            bridge_status,
            check_update,
            install_update
        ])
        .build(tauri::generate_context!())
        .expect("error while building Peripheral Hub");

    app.run(|app_handle, event| {
        if matches!(
            event,
            tauri::RunEvent::ExitRequested { .. } | tauri::RunEvent::Exit
        ) {
            app_handle.state::<BridgeProcess>().stop();
        }
    });
}
