<h1 align="center">Peripheral Hub</h1>

<p align="center">
  <img src="app-icon.png" alt="Peripheral Hub icon" width="128" />
</p>

<p align="center">
  <b>One dark, minimal Windows hub for your web-based mouse, keyboard and headset configurators.</b><br />
  Native multi-webview shell built with Tauri v2 + WebView2 — real WebHID, real logins, and
  every configurator pinned to its own origin.
</p>

<p align="center">
  <a href="https://github.com/HappyButNotHappyWhy/peripheral-hub/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/HappyButNotHappyWhy/peripheral-hub?style=flat-square&amp;label=release&amp;color=2ea44f" /></a>
  <a href="https://github.com/HappyButNotHappyWhy/peripheral-hub/releases"><img alt="Total downloads" src="https://img.shields.io/github/downloads/HappyButNotHappyWhy/peripheral-hub/total?style=flat-square&amp;color=2ea44f" /></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" /></a>
  <a href="https://tauri.app"><img alt="Built with Tauri v2" src="https://img.shields.io/badge/Tauri-v2-24C8DB?style=flat-square&amp;logo=tauri&amp;logoColor=white" /></a>
  <img alt="Platform: Windows 10/11" src="https://img.shields.io/badge/platform-Windows%2010%2F11-0078D4?style=flat-square&amp;logo=windows11&amp;logoColor=white" />
  <img alt="WebHID enabled" src="https://img.shields.io/badge/WebHID-enabled-8b5cf6?style=flat-square" />
</p>

<p align="center">
  <a href="https://github.com/HappyButNotHappyWhy/peripheral-hub/releases/latest">
    <img alt="Download Peripheral Hub for Windows" src="https://img.shields.io/badge/Download-Windows%20installer-2ea44f?style=for-the-badge&amp;logo=windows11&amp;logoColor=white" />
  </a>
</p>

---

## Download and install (no build tools needed)

Prebuilt Windows installers are attached to
[GitHub Releases](https://github.com/HappyButNotHappyWhy/peripheral-hub/releases/latest):

1. Download **`Peripheral-Hub_0.5.0_x64-setup.exe`** (NSIS installer, recommended) or
   `Peripheral-Hub_0.5.0_x64_en-US.msi`.
2. Run the installer and launch **Peripheral Hub** from the Start menu.

End users do **not** need Rust, Visual Studio Build Tools, or Node.js. The app is compiled and
packaged with OpenMouse Bridge already bundled inside (including its own Node.js runtime and
native-hid helper), so there is nothing else to install.

The only runtime requirement is Windows 10/11 with the **Microsoft Edge WebView2 Runtime**
(preinstalled on Windows 11). The installer uses Tauri's WebView2 bootstrapper and downloads it
automatically if it is missing. Rust, Visual Studio Build Tools, and Node.js are only needed if
you want to build Peripheral Hub from source (see [Requirements](#requirements-building-from-source)).

## Screenshots

<p align="center">
  <img src="docs/screenshots/logitech-razer.png" alt="Peripheral Hub showing the Logitech &amp; Razer tab: OpenMouse Control with a Razer Viper V3 HyperSpeed connected over the bundled OpenMouse Bridge." width="860" />
</p>

<p align="center">
  <sub><b>Logitech &amp; Razer</b> — OpenMouse Control with the bundled OpenMouse Bridge connected to a Razer Viper V3 HyperSpeed.</sub>
</p>

<p align="center">
  <img src="docs/screenshots/headset.png" alt="Peripheral Hub showing the Headset tab with a Logitech G733 connected and the compatibility notice on the Equalizer page." width="860" />
</p>

<p align="center">
  <sub><b>Headset</b> — Open Headset Control Panel connected to a Logitech G733, with the G733 equalizer compatibility notice.</sub>
</p>

## Features

- 🖥️ **One window, real web configurators:** four built-in tabs — **Mouse** (Rapoo AHUB),
  **Keyboard** (LEOBOG), **Logitech & Razer** (OpenMouse Control) and **Headset** (Open Headset
  Control Panel) — each loaded as a real top-level WebView2 page at its own origin, so WebHID
  device choosers, logins and storage work normally.
- 🔗 **Custom links:** add, rename, re-point and remove up to 24 custom configurator tabs, each in
  its own isolated native webview; every tab (built-ins included) can be renamed or repointed,
  and built-ins can be restored to their defaults.
- 🧩 **Bundled OpenMouse Bridge:** the official portable OpenMouse Bridge 1.0.5 (Windows x64) ships
  inside the app and starts headlessly with Peripheral Hub, so protected Razer mice work without a
  separate installer, tray icon or Windows startup entry. It stops with the hub (even on a crash,
  via a kill-on-close Job Object), preserves its settings between launches, and is restarted if it
  exits early when the Logitech & Razer tab is selected or reloaded.
- ⚡ **Auto-apply for Logitech & Razer:** OpenMouse Control normally stages every change behind a
  "PENDING — Apply changes" bar; a shim injected into the Logitech & Razer tab clicks it
  automatically once changes settle, so DPI, polling rate and button remaps write to the mouse
  without the extra step. Combined with the Bridge's hybrid mode (kept on), the mouse's settings
  are also re-applied automatically after replug or reboot.
- 🎧 **G733 compatibility fix:** a small Headset-tab shim catches the known G733 firmware
  `INVALID_ARGUMENT` equalizer-write rejection, hides the scary error toast, and disables the
  Equalizer page with a clear notice while battery, sidetone and lighting keep working.
- 🔒 **Security by default:** every remote webview is pinned to its configured origin host+port
  (HTTPS never downgrades to HTTP); off-origin links and `target="_blank"` open in the system
  browser; remote pages receive no Tauri IPC; WebView2 permissions are denied except
  clipboard-read and autoplay; modal dialogs hide native webviews so they never paint over them.
- 🖥️ **Settings tab, system tray & themes:** a local Settings screen (last tab) toggles
  close-to-tray and open-on-sign-in, shows live OpenMouse Bridge status, and offers five color
  themes (Slate, Ocean, Violet, Ember, High Contrast). With close-to-tray (on by default) the
  close button hides the hub to the tray — left-click the icon or use its menu to restore it,
  tray → Quit stops hub and Bridge — so mouse profiles keep applying in the background.
- 🔄 **In-app updates.** Settings → Updates checks GitHub Releases for a newer signed build;
  the hub downloads, verifies the minisign signature, runs the installer and restarts itself.
- ✨ **Polished desktop UX:** dark theme, responsive compact sidebar, keyboard-navigable tab list,
  loading overlay with a fallback timer, reload button, WebHID status badge, toasts, and persisted
  settings (`tabs.json`, BOM-tolerant and written atomically).
- 📦 **Prebuilt Windows releases:** download the installer and run — no Rust, Visual Studio or
  Node.js needed. MIT-licensed source, NSIS installer and MSI bundle for Windows 10/11, with
  third-party licenses and credits documented in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
  and [CREDITS.md](CREDITS.md).

### Built-in configurators

| Tab | Default page | What it controls |
| --- | --- | --- |
| **Mouse** | [`hub.rapoo.com`](https://hub.rapoo.com/) | Rapoo mice via the Rapoo AHUB web driver |
| **Keyboard** | [`leobog.driveall.cn`](https://leobog.driveall.cn/#/) | LEOBOG keyboards via the LEOBOG web driver |
| **Logitech & Razer** | [`control.openmouse.app`](https://control.openmouse.app/) | Logitech and Razer mice via [OpenMouse](https://openmouse.app/), with bundled OpenMouse Bridge for protected Razer HID interfaces |
| **Headset** | [`blzkz.github.io/open-headset-control-panel`](https://blzkz.github.io/open-headset-control-panel/) | Logitech and other gaming headsets via Open Headset Control Panel Web |
| **+ custom** | Anything you add | Any web-based configurator, isolated in its own webview |

### Logitech and Razer mice

The **Logitech & Razer** tab opens [OpenMouse Control](https://control.openmouse.app/), one
open-source configurator for both brands. It supports most Logitech gaming and productivity mice
(G502 family, G502 X / X PLUS / LIGHTSPEED, G305 / G304, G Pro Wireless / Pro X Superlight, G402,
MX Master 3S / 4, and many more) as well as Razer gaming mice (DeathAdder, Viper, Basilisk, Cobra,
Naga and others; check [OpenMouse's supported devices](https://openmouse.app/supported) for each
model's status).

What you can configure depends on the model: DPI stages, polling / report rate, lift-off
distance, button remapping, onboard profiles, lighting, battery and diagnostics are exposed when
the mouse supports them. Click the mouse you want in OpenMouse (or **Add device**) and pick it in
the native WebView2 device chooser. No Logitech G HUB or Razer Synapse install is required.

**OpenMouse Bridge on Windows:** Since Chromium 153 (including the WebView2 runtime this app
uses), WebHID can no longer reach the protected mouse control interface most Razer mice use, so
those models need the [OpenMouse Bridge](https://openmouse.app/blog/openmouse-bridge) helper
running. Peripheral Hub bundles the official portable OpenMouse Bridge 1.0.5 for Windows and
starts it automatically in headless mode when the hub opens, then stops it when the hub closes —
there is nothing extra to install, and no tray icon or Windows startup entry is added. OpenMouse
detects it automatically (the OpenMouse sidebar shows **Bridge connected**). Some models with a
vendor-defined control interface may work over WebHID without Bridge, and Bridge is optional for
Logitech and other mice that work over WebHID directly.

The bundled Bridge lives in `<install dir>\openmouse-bridge\` and keeps its config, device cache
and logs under `%APPDATA%\com.peripheralhub.desktop\openmouse-bridge\` (automatic updates and
autostart are disabled there, and hybrid device mode is kept on so Bridge re-applies the mouse's
saved settings when the web page is not connected). If another Bridge is already listening on
`127.0.0.1:17846` — for example a separately installed copy — the hub reuses it instead of
starting a second one.

### Logitech headsets

The **Headset** tab opens [Open Headset Control Panel Web](https://blzkz.github.io/open-headset-control-panel/),
an open-source WebHID configurator for gaming headsets. It covers most Logitech headsets —
G733 LIGHTSPEED, G633 / G635 / G933 / G935, G533 / G535, G431 / G432 / G433, G930, Zone Wired /
Zone 750, PRO X Wireless / PRO X 2 LIGHTSPEED, PRO Wireless, ASTRO A50 and more — as well as
headsets from SteelSeries, HyperX, Corsair, Sony, Audeze and other brands. Available controls
depend on the model: sidetone, 10-band equalizer, RGB lighting, battery voltage / charging,
auto power-off, microphone options and chat mix where the hardware exposes them.

Click **Connect headset** and pick your headset in the native WebView2 device chooser. On the
development machine the connected G733 (`046d:0b1f`) is detected over HID++ 4.2 and exposes
battery (ADC `0x1f20`), sidetone (`0x8300`), 10-band equalizer (`0x8310`) and RGB lighting
(`0x8070`).

Notes:

- Connecting applies the site's current profile (by default sidetone 0, flat EQ, static blue
  lighting) to the headset. Adjust its profile after connecting if you want other values.
- Advanced software audio effects (Blue VO!CE, DTS Headphone:X surround) stay G HUB-only; the
  WebHID panel controls hardware features on the headset itself.
- The panel works alongside Logitech G HUB running, but if a device fails to open, close G HUB
  and reconnect.
- Some G733 firmware (observed on `046d:0b1f`, firmware `U2 00.09`) rejects the HID++ Equalizer
  write with `INVALID_ARGUMENT`, which made the web panel show a red toast on every connect.
  Peripheral Hub injects a small compatibility script into the Headset webview only: it catches
  that first rejection, hides the error, disables the Equalizer page with a notice explaining
  that this firmware cannot accept hardware EQ writes, and leaves battery, sidetone and lighting
  fully functional. The script is a no-op if the Headset tab points at another site.
- Like OpenMouse, Open Headset runs entirely in the page over WebHID; headsets do not need the
  OpenMouse Bridge helper.

Every tab — including the four built-in Mouse, Keyboard, Logitech & Razer and Headset tabs — can
be renamed and pointed at a different link with its pencil (edit) button. Custom links and
built-in edits are saved in `<app config dir>\tabs.json`
(`%APPDATA%\com.peripheralhub.desktop\tabs.json`) together with the last selected tab and the
Settings switches, so they survive restarts. The Settings tab itself is fixed hub UI: always last
in the sidebar, never editable, never removable.

## Tabs and custom links

- Click the pencil on any tab row to open **Edit web driver**. Change its name, its link, or both,
  then press **Save changes**. Built-in tabs also show **Restore default** to go back to their
  original names and links (Rapoo, LEOBOG, OpenMouse for Logitech & Razer, OpenHeadset).
  Built-in tabs cannot be removed.
- Changing a tab's link re-points that same tab's webview at the new origin (the navigation
  policy is updated live), so logins and WebHID work on the new site and the old site's origin
  is no longer trusted inside that webview.
- Click **Add driver** (the `+` button under the tab list), paste a link, optionally give it a
  name (defaults to the host name), and press **Add driver**.
- Bare hosts (`example.com/config`) default to `https://`. Only `http://` and `https://` links
  are accepted; links with embedded usernames/passwords are rejected; duplicates are rejected;
  up to 24 custom links are allowed; titles are capped at 40 characters.
- Every custom link gets its own isolated native webview and its own tab (`hub-1`, `hub-2`, ...).
- Remove a custom link with the small `×` on its tab row (or `Delete`/`Backspace` while the tab
  is focused), then confirm.
- The reload button in the sidebar footer reloads the active tab's page and shows the loading
  spinner until it finishes again.
- The sidebar tab list scrolls when there are more tabs than fit.

## Requirements (building from source)

Installing or running a [prebuilt release](#download-and-install-no-build-tools-needed) needs
none of these; they are only required to compile the app yourself:

- Windows 10/11 with the **Microsoft Edge WebView2 Runtime** (pre-installed on current Windows 11).
- **Rust 1.92+** with the MSVC toolchain (`rustup default stable-msvc` + Visual Studio Build Tools with the "Desktop development with C++" workload).
- **Node.js 20.19+** (or 22.12+) and npm.

## Commands

Run everything from the repository root:

```powershell
# 1. Install JavaScript dependencies (Vite, @tauri-apps/api, @tauri-apps/cli)
npm install

# 2. Type-check / compile-check the Rust side (does not produce a runnable binary)
cargo check --manifest-path src-tauri\Cargo.toml

# 3. Start the app in development (runs Vite on http://localhost:1420 + compiles and launches Tauri)
npm run tauri dev
```

Release build: `npm run tauri build` (bundles an NSIS installer and an MSI for Windows; both
include the bundled OpenMouse Bridge, so the NSIS setup is about 34 MB and the MSI about 51 MB).

> **Maintainers — signed in-app updates.** `createUpdaterArtifacts` is enabled, so release builds
> must have the updater key available: set `TAURI_SIGNING_PRIVATE_KEY` to the path of
> `peripheral-hub-updater.key` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` to its password before
> `npm run tauri build`. The build then also emits `…-setup.exe.sig`. Publishing an update means:
> create the GitHub release tag, upload the installers **plus a `latest.json`** containing the new
> version, the asset URL and the `.sig` contents (the public key is embedded in
> `tauri.conf.json → plugins.updater.pubkey`). The private key lives outside this repository on
> the maintainer machine — losing it breaks in-app updates for everyone.

> `cargo check` in debug mode uses the Vite dev server URL and does not embed the frontend. For a
> release check or `cargo build --release`, build the frontend first with `npm run build` so that
> `dist\` exists. `npm run tauri build` runs the frontend build itself.

## How it works

```
┌──────────────────────────────────────────────────────────────────────┐
│ Native window "main" (dark title bar, 1320×860, min 780×560)         │
│                                                                      │
│  ┌───────────────────┬──────────────────────────────────────────────┐│
│  │ Webview "main"    │ One remote webview per tab, e.g. "mouse",    ││
│  │ (local Vite)      │ "keyboard", "logitech", "headset", "hub-1"...││
│  │                   │ Only the active one is visible, positioned   ││
│  │  Sidebar          │ exactly over the stage rectangle.            ││
│  │  tabs + "+"       │                                              ││
│  └───────────────────┴──────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────────────┘
```

- The native window is built in Rust (`src-tauri/src/lib.rs`) and hosts one local shell webview
  plus **one remote webview per tab**, using Tauri's `unstable` multiwebview API
  (`Window::add_child`).
- `main` is the local frontend (Vite). It owns the sidebar, tab dialogs and placeholder stage,
  and never embeds vendor sites in an `<iframe>`.
- Remote webviews load the vendor hubs / custom links from their real origins. They are created
  at startup (instant tab switching) and stay alive hidden in the background.
- **First paint on startup:** the shell webview starts loading as soon as it is added, and
  WebView2 pumps the message queue while the remaining child webviews are created, so shell IPC
  (`list_tabs`, `show_tab`, `layout_webviews`) can run re-entrantly before `setup` finishes. Rust
  therefore publishes the planned tab list, active key, policies and estimated bounds **before**
  adding any webview, and keeps a `ready` flag false until every remote webview exists. Early
  `show_tab`/`layout_webviews` calls only record the active tab and measured stage rectangle;
  then `setup` applies the latest bounds to every child, marks the state ready, and shows /
  repaints / focuses the active webview before the window appears. Without that ordering, the
  initial `show_tab` failed with `unknown tab`, all webviews stayed hidden, and the stage looked
  blank until the user clicked another tab or reloaded the shell.
- On startup and on every resize, the shell measures its empty stage element with
  `ResizeObserver` and invokes `layout_webviews { x, y, width, height }` (logical/CSS pixels).
  Rust moves and resizes every remote webview to that rectangle **without holding the state
  lock across UI-thread calls** (a page-load callback on the UI thread may need the same lock).
- **Bundled OpenMouse Bridge:** `src-tauri/src/bridge.rs` starts the portable
  `openmouse-bridge.exe` from Tauri's resource directory (`openmouse-bridge/`) in `--headless`
  mode before any remote webview loads. It gets a dedicated `OPENMOUSE_BRIDGE_CONFIG` file in the
  hub's app config directory where only `automaticUpdates: false`, `autostartConfigured: true`,
  `hybridMode: true` and `trayHintShown: true` are enforced; every other Bridge setting already in
  that file is preserved across launches. This keeps Bridge from registering a Windows Run entry,
  showing a tray panel, or rewriting files in the install directory, while hybrid mode lets it
  re-apply the mouse's saved profile on its own. The hub reuses an already listening Bridge; its own
  child is stopped on exit and assigned to a kill-on-close Job Object on Windows so it cannot
  outlive the hub after a crash or forced termination. Selecting or reloading the Logitech & Razer
  tab re-checks Bridge and restarts the bundled child if it exited unexpectedly.
- Selecting a tab invokes `show_tab { tab }`. Rust shows/repositions/focuses the matching webview
  and hides **all** others, so the stage never flashes the placeholder between tabs. Showing a
  hidden controller also forces a repaint (a 1px width nudge and restore) so a page that loaded
  while hidden paints immediately instead of staying blank.
- The shell's loading overlay is dismissed when Rust's `on_page_load` handler sees
  `PageLoadEvent::Finished` for that tab (emitted as the `hub-page-load` event with the tab key).
  When the finishing page is the active one, the handler re-shows, repaints and re-focuses it so
  a controller that finished loading while hidden still paints. `show_tab` also returns whether
  that tab already finished loading (catching events emitted before the listener attached), and
  a 4-second fallback timer dismisses the overlay anyway.
- Adding a tab uses the **async** `add_tab` command and removing one uses the **async**
  `remove_tab` command. `Window::add_child` / `Webview::close` deadlock on Windows when called
  from a synchronous command (which runs on the main thread); async commands run on a worker
  thread, which is the documented-safe way to create webviews at runtime. `edit_tab` is
  synchronous because it only updates state, swaps the navigation policy and navigates an
  existing webview. Commands that create/close/navigate wait for `ready`, so they cannot race
  with startup.
- While the add/edit/remove `<dialog>` is open, the shell calls `set_overlay(true)` so Rust hides
  all remote webviews — otherwise the native webview would paint on top of the dialog. Closing the
  dialog reveals the active tab again. Dialogs are dismissed explicitly before selecting a tab
  because the DOM `close` event is queued and would otherwise arrive after `show_tab`.

## Permissions and security

**Tauri capability** — `src-tauri/capabilities/default.json` grants only `core:default` to
`webviews: ["main"]` with `local: true` and no `remote.urls`. Remote pages get no Tauri IPC at
all. Every Rust command also checks that the caller is the local `main` webview.

**Navigation policy** (applied per remote webview in `remote_builder`):

- Built-in hubs: by default only their exact HTTPS host (`https://hub.rapoo.com`,
  `https://leobog.driveall.cn`, `https://control.openmouse.app`, `https://blzkz.github.io`)
  may render inside their webview. If a built-in tab is edited to a different link, its webview
  is pinned to that configured URL's exact host and port instead (same rules as custom links
  below).
- Custom links (and edited built-in links): only the exact host **and port** they were configured
  with may render, and only with the configured scheme — an `http://` link may also upgrade to
  `https://` on that same host/port, but an `https://` link can never be redirected down to
  `http://`. Redirects to any other host are cancelled and opened in the default browser.
- The policy lives behind an `Arc<Mutex<NavPolicy>>` shared between the state map and the
  webview's navigation/new-window closures, so editing a tab's URL updates it live without
  recreating the webview; the old origin is rejected immediately.
- Any other `http(s)` navigation is cancelled inside the app and opened in the user's **default
  system browser** via `tauri_plugin_opener::open_url` (Rust-side only; the opener plugin is not
  registered with `.plugin(...)`, so it exposes no IPC commands).
- `window.open(...)` / `target="_blank"` never opens in-app windows: same-origin targets navigate
  the current webview, other `http(s)` URLs go to the system browser, everything else is denied.
- Non-http(s) schemes are blocked.

**WebView2 permission requests** (`on_permission_request`):

- `ClipboardRead` and `Autoplay` are allowed.
- Everything else (camera, microphone, geolocation, notifications, MIDI, sensors, local fonts,
  file-system access, ...) is denied outright.
- **WebHID is not part of this handler.** Chromium/WebView2 does not raise a `PermissionRequested`
  event for `navigator.hid`, and Tauri's `PermissionKind` has no HID variant. On Windows,
  WebView2 exposes `navigator.hid` on secure HTTPS pages and shows its own native device chooser
  when a page calls `navigator.hid.requestDevice()`. Each hub/custom link runs directly in its
  own WebView2 webview on its real origin, so clicking "connect / pair" opens that chooser with
  no extra Tauri configuration. (On macOS/Linux, WKWebView/WebKitGTK do not implement WebHID —
  this app targets Windows/WebView2.)
- If a device is not listed in the chooser, make sure the cable is a data cable, close other
  software that holds the HID interface exclusively, and update the WebView2 Runtime.
- Note: a plain `http://` custom link is not a secure context, so WebHID will not be available
  on it. Use `https://` (or `http://localhost`) for configurators that need device access.

**Local shell CSP** — `tauri.conf.json` sets a restrictive CSP for the local UI only
(`script-src 'self'`, no remote content, `connect-src` limited to Tauri IPC and the Vite HMR
socket in development). `withGlobalTauri` is `false`. Tab titles and URLs (including the ones
typed into the edit dialog) are inserted with `textContent`, never as HTML.

**Other hardening**

- Remote webviews use `disable_drag_drop_handler()` so WebView2's native drag & drop works.
- Webviews get an opaque dark background color (`#0b0d12`) matching the shell to avoid flashes.
- The window is created hidden and shown once all startup webviews exist; dark theme forced.
- A system tray icon is created at startup. With the persisted `settings.closeToTray` switch on
  (default), `CloseRequested` is prevented and the window hides instead of quitting; a tray click,
  the tray menu or a second app launch (single-instance) restores it, and tray → Quit exits —
  which still stops the bundled OpenMouse Bridge through the RunEvent handler.
- `tabs.json` is only read as plain data: `tabs` holds custom links, `overrides` holds edited
  built-in names/URLs, `active` holds the last selected tab key, and `settings` holds the Settings
  switches. Malformed entries are
  skipped, invalid/duplicate custom keys are regenerated, invalid built-in overrides fall back
  to defaults, and a corrupt file falls back to defaults.

## Project structure

```
.
├─ index.html                  Shell markup (sidebar, dialogs, toast, placeholder stage)
├─ app-icon.png                Source icon (1024×1024), used to generate src-tauri/icons
├─ package.json                Scripts: dev, build, preview, tauri; npm metadata
├─ vite.config.js              Vite dev server on fixed port 1420 (strictPort)
├─ LICENSE                     Peripheral Hub MIT license
├─ THIRD_PARTY_NOTICES.md      Third-party components, licenses, source links, trademarks
├─ CREDITS.md                  Credits and protocol references
├─ licenses/                   Copies of MIT / Apache-2.0 / AGPL-3.0 / OFL-1.1 texts
├─ docs/
│  └─ screenshots/             README screenshots (logitech-razer.png, headset.png)
├─ src/
│  ├─ main.js                  Tab rendering, add/edit/remove dialogs, reload, layout + Tauri bridge
│  └─ styles.css               Dark theme, tab list, dialog/toast styles, compact sidebar
└─ src-tauri/
   ├─ Cargo.toml               tauri (features = ["unstable"]), tauri-build, tauri-plugin-opener,
   │                           serde, serde_json, windows-sys (Job Objects)
   ├─ build.rs                 tauri_build::build()
   ├─ tauri.conf.json          Window-less app config (window is built in Rust), CSP, bundle metadata
   │                           (bundles openmouse-bridge/ as an app resource)
   ├─ openmouse-bridge/        Official portable OpenMouse Bridge 1.0.5 for Windows, untouched release
   │                           extraction: openmouse-bridge.exe (MIT), native-hid/ (bundled Node
   │                           runtime + node_modules incl. AGPL-3.0-or-later protocol packages; see
   │                           THIRD_PARTY_NOTICES.md), README.md, DM-Sans-OFL.txt
   ├─ capabilities/
   │  └─ default.json          core:default for local webview "main" only
   ├─ icons/                   Generated by `npx tauri icon app-icon.png`
   └─ src/
      ├─ main.rs               Binary entry point
      ├─ bridge.rs             Bundled OpenMouse Bridge lookup, headless launch, reuse, config
      │                        preservation, restart, Job Object + shutdown lifecycle
      ├─ headset_compat.js     Document-start shim for the Headset webview: suppresses the known
      │                        G733 INVALID_ARGUMENT equalizer error and adds a notice
      ├─ openmouse_compat.js   Document-start shim for the Logitech & Razer webview: clicks
      │                        OpenMouse Control's "Apply changes" button automatically once
      │                        staged edits settle (origin-gated, with a no-progress guard)
      └─ lib.rs                Window + shell/custom/built-in webviews, navigation/permission
                               policy, persistence, commands
```

## Rust commands (callable only by the shell webview)

| Command | Purpose |
| --- | --- |
| `list_tabs` | Returns built-in + custom tabs + Settings, the persisted active tab key, the persisted settings, and the live autostart state |
| `show_tab { tab }` | Selects a tab and (only when it changed) persists the choice; reveals, repaints and focuses its webview while hiding all others; for Settings it hides every remote webview and returns `true` |
| `layout_webviews { x, y, width, height }` | Applies the stage rectangle to every remote webview, then reveals the active tab |
| `set_overlay { visible }` | Hides all remote webviews while a shell dialog is open, reveals active on close |
| `add_tab { title, url }` | Async. Validates the link, creates its hidden webview, inserts it before the Settings tab, persists |
| `edit_tab { key, title, url }` | Edits any tab's name and/or URL, updates its navigation policy, navigates the webview when the URL changed, persists the change (built-ins store an override; the Settings tab is rejected) |
| `remove_tab { key }` | Async. Removes a custom tab, closes its webview, returns the active tab key |
| `reload_tab { key }` | Reloads a tab's page and clears its loaded flag so the overlay shows again |
| `save_settings { closeToTray, autostart, theme }` | Persists the Settings switches and theme, and registers/removes the Windows sign-in entry when `autostart` differs from the live state |
| `bridge_status` | Whether OpenMouse Bridge is listening on `127.0.0.1:17846` (Settings tab status pill) |
| `check_update` | Async. Queries the GitHub release feed via `tauri-plugin-updater`; returns `null` when current or `{ version, date, notes }` when an update exists |
| `install_update` | Async. Streams the signed installer to a temp folder, verifies the minisign signature, launches the NSIS installer (which restarts the hub), and exits the running app |

## Frontend commands

```powershell
npm run dev        # Vite alone (browser preview: sidebar works, hubs do not load, hint explains why)
npm run build      # production bundle into dist\
npm run tauri dev  # full desktop app in development
npm run tauri build # release exe + MSI + NSIS installer
```

Regenerating icons after editing `app-icon.png`: `npx tauri icon app-icon.png`.

## Credits and references

See [CREDITS.md](CREDITS.md) for the full credits list and protocol references. Highlights:

- **OpenMouse / OpenMouse Control** and **OpenMouse Bridge** by the OpenMouse Project
  contributors — <https://github.com/OpenMouse-Project/openmouse> and
  <https://github.com/OpenMouse-Project/OpenMouse-Bridge>
- **Open Headset Control Panel** by blzkz — <https://github.com/blzkz/open-headset-control-panel>
- **Rapoo AHUB** and **LEOBOG** vendor web configurators
- **Tauri**, Wry, Tao and the WebView2 / Rust / Vite communities
- HID++ protocol references: Solaar, OpenLogi, g733-control and HeadsetControl

## Licenses

- **Peripheral Hub** is licensed under the **MIT License** — see [LICENSE](LICENSE).
- Third-party components (including the bundled OpenMouse Bridge and its AGPL-3.0-or-later
  native-hid protocol packages), remote sites, build dependencies and trademarks are documented
  in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Copies of license texts are in [`licenses/`](licenses/).

Product names and trademarks (Logitech, Razer, Rapoo, LEOBOG, etc.) belong to their respective
owners; this project is independent and not affiliated with or endorsed by them.
