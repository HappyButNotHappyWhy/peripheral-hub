# Third-party notices

Peripheral Hub itself is licensed under the MIT License (see [LICENSE](LICENSE)).
It interacts with, and in one case redistributes, third-party software. Those components remain
under their own licenses. This file lists them, where their license texts live, and where their
source code can be found.

## Bundled with Peripheral Hub

### OpenMouse Bridge 1.0.5 (Windows x64 portable release)

- **Upstream:** <https://github.com/OpenMouse-Project/OpenMouse-Bridge>
- **Release:** `v1.0.5`, asset `openmouse-bridge-windows-x64-full.zip`
- **Archive SHA-256:** `95ca98a116be72d366d681e8e1d308914f8d4b1e11c431c8132bfbce4cab11b1`
- **Location:** `src-tauri/openmouse-bridge/` (unmodified extraction of the official release archive,
  bundled into the app's resources and launched in `--headless` mode by `src-tauri/src/bridge.rs`)
- **License:** MIT (declared as `license = "MIT"` in the upstream `Cargo.toml`); see
  [`licenses/OpenMouse-Bridge-MIT.txt`](licenses/OpenMouse-Bridge-MIT.txt).

The portable Bridge package itself contains additional third-party components:

| Component | Version | License | Source / license text |
| --- | --- | --- | --- |
| `@openmouse/protocol` | 0.1.0 | AGPL-3.0-or-later | <https://github.com/OpenMouse-Project/mouse-protocol> · `licenses/AGPL-3.0-or-later.txt` and `src-tauri/openmouse-bridge/native-hid/node_modules/@openmouse/protocol/LICENSE` |
| `@openmouse/keyboard-protocol` | 0.1.0 | AGPL-3.0-or-later | <https://github.com/OpenMouse-Project/keyboard-protocol> · `src-tauri/openmouse-bridge/native-hid/node_modules/@openmouse/keyboard-protocol/LICENSE` |
| Node.js runtime (`native-hid/node/node.exe`) | v24.18.1 | MIT | <https://github.com/nodejs/node/blob/main/LICENSE> |
| `node-hid` | 3.4.0 | MIT OR X11 | <https://github.com/node-hid/node-hid> · `src-tauri/openmouse-bridge/native-hid/node_modules/node-hid/LICENSE-bsd.txt` |
| HIDAPI (bundled inside `node-hid`) | — | BSD-3-Clause / GPL-3.0 / original HIDAPI (user's choice) | <https://github.com/libusb/hidapi> · `src-tauri/openmouse-bridge/native-hid/node_modules/node-hid/hidapi/LICENSE*.txt` |
| `node-addon-api` | 8.9.2 | MIT | <https://github.com/nodejs/node-addon-api> · `src-tauri/openmouse-bridge/native-hid/node_modules/node-addon-api/LICENSE.md` |
| `pkg-prebuilds` | 1.1.0 | MIT | <https://github.com/Julusian/pkg-prebuilds> · `src-tauri/openmouse-bridge/native-hid/node_modules/pkg-prebuilds/LICENSE` |
| DM Sans font | — | SIL Open Font License 1.1 | <https://fonts.google.com/specimen/DM+Sans> · `src-tauri/openmouse-bridge/DM-Sans-OFL.txt` (also copied to `licenses/SIL-OFL-1.1.txt`) |
| OpenMouse Bridge Rust binary dependencies | — | MIT / Apache-2.0 / BSD / ISC and others | see the upstream repository's `Cargo.lock` and crate metadata at <https://github.com/OpenMouse-Project/OpenMouse-Bridge> |

> **AGPL note:** The bundled `native-hid` helper uses `@openmouse/protocol` and
> `@openmouse/keyboard-protocol`, both licensed **AGPL-3.0-or-later**. Their unmodified source is
> available at the repositories linked above; the full license text is reproduced in
> `licenses/AGPL-3.0-or-later.txt` and inside the bundled package. If you redistribute a build of
> Peripheral Hub, keep the bundled license files and this notice intact and comply with the AGPL
> for those components.

## Remote configurators (not bundled — opened from their own sites)

Peripheral Hub is a hub/shell; it does not bundle or modify these web apps. They load directly
from their own origins in isolated webviews when the user opens their tab.

| Tab | Site | License / terms | Source / reference |
| --- | --- | --- | --- |
| Logitech & Razer | <https://control.openmouse.app/> | AGPL-3.0 | <https://github.com/OpenMouse-Project/openmouse> |
| Headset | <https://blzkz.github.io/open-headset-control-panel/> | GPL-3.0-or-later | <https://github.com/blzkz/open-headset-control-panel> |
| Mouse | <https://hub.rapoo.com/> | Vendor site; Rapoo trademarks | Rapoo AHUB web driver |
| Keyboard | <https://leobog.driveall.cn/> | Vendor site; LEOBOG trademarks | LEOBOG web driver |

`src-tauri/src/headset_compat.js` is original Peripheral Hub code (MIT). It observes WebHID
traffic at runtime to work around a known Logitech G733 firmware error in the remote Open
Headset Control Panel page; it does not copy code from that project.

## Build and runtime dependencies (installed via npm / Cargo, not vendored except Cargo.lock / package-lock.json)

| Component | License | Source |
| --- | --- | --- |
| Tauri (`tauri`, `tauri-build`, `tauri-plugin-opener`, `tauri-plugin-autostart`,
`tauri-plugin-single-instance`, `tauri-plugin-updater`, `wry`, `tao`, etc.) | MIT OR Apache-2.0 | <https://github.com/tauri-apps/tauri> |
| `serde` / `serde_json` | MIT OR Apache-2.0 | <https://github.com/serde-rs/serde> |
| `windows-sys` | MIT OR Apache-2.0 | <https://github.com/microsoft/windows-rs> |
| Vite | MIT | <https://github.com/vitejs/vite> |
| `@tauri-apps/api`, `@tauri-apps/cli` | MIT OR Apache-2.0 | <https://github.com/tauri-apps/tauri> |

Copies of the common license texts are in [`licenses/`](licenses/):
[`MIT.txt`](licenses/MIT.txt), [`Apache-2.0.txt`](licenses/Apache-2.0.txt),
[`AGPL-3.0-or-later.txt`](licenses/AGPL-3.0-or-later.txt),
[`SIL-OFL-1.1.txt`](licenses/SIL-OFL-1.1.txt),
[`OpenMouse-Bridge-MIT.txt`](licenses/OpenMouse-Bridge-MIT.txt).
The exact dependency versions are pinned in `package-lock.json` and
`src-tauri/Cargo.lock`; their own license files remain in the installed packages.

## Trademarks

Logitech, Logitech G, G733, Razer, Viper, Rapoo, LEOBOG and all other product and company names
are trademarks or registered trademarks of their respective owners. Peripheral Hub is an
independent project and is not affiliated with or endorsed by any of these companies.
