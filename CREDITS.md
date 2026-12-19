# Credits and references

Peripheral Hub exists because of these open-source projects and the communities that reverse
engineered and documented Logitech/Razer device protocols.

## Projects and people

- **[OpenMouse](https://github.com/OpenMouse-Project/openmouse)** and
  **[OpenMouse Control](https://control.openmouse.app/)** by the OpenMouse Project contributors —
  the browser-based mouse configurator behind the **Logitech & Razer** tab. OpenMouse is
  licensed AGPL-3.0.
- **[OpenMouse Bridge](https://github.com/OpenMouse-Project/OpenMouse-Bridge)** by the OpenMouse
  Project contributors — the companion helper that lets modern Chromium/WebView2 reach protected
  Razer HID interfaces. Peripheral Hub bundles the official v1.0.5 portable Windows release and
  starts it automatically. Bridge is MIT-licensed; its native-hid helper includes AGPL-3.0-or-later
  protocol packages (see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).
- **[Open Headset Control Panel](https://github.com/blzkz/open-headset-control-panel)** by
  **blzkz** — the WebHID headset configurator behind the **Headset** tab (GPL-3.0-or-later).
- **[Rapoo AHUB](https://hub.rapoo.com/)** and **[LEOBOG](https://leobog.driveall.cn/)** — vendor
  web configurators opened by the built-in Mouse and Keyboard tabs.
- **[Tauri](https://tauri.app/)** and the Tauri, Wry, Tao, and WebView2 communities — the native
  shell and multiwebview foundation (MIT/Apache-2.0).

## Protocol references used while investigating device support

These were used as public references while diagnosing headset/mouse behavior; no code from them
is bundled except what is already part of OpenMouse Bridge:

- **pwr-Solaar/Solaar** — HID++ feature implementations and device reports, especially the
  `0x8310` Equalizer setting and G733 device notes:
  <https://github.com/pwr-Solaar/Solaar>
- **AprilNEA/OpenLogi** — HID++ `0x8310` equalizer documentation and G733 v1 notes:
  <https://github.com/AprilNEA/OpenLogi> and issue #1683:
  <https://github.com/AprilNEA/OpenLogi/issues/1683>
- **felipearomani/g733-control** — G733 HID++ feature reference (lights, equalizer, sidetone,
  battery): <https://github.com/felipearomani/g733-control>
- **HeadsetControl** — community headset control protocol reference:
  <https://github.com/Sapd/HeadsetControl>

## Bundled asset credits

- App icon: `app-icon.png` (provided for this project; regenerate platform icons with
  `npx tauri icon app-icon.png`).
- DM Sans font (used inside OpenMouse Bridge's interface resources, not by the Peripheral Hub
  shell itself): © The DM Sans Project Authors, SIL Open Font License 1.1; license text in
  `src-tauri/openmouse-bridge/DM-Sans-OFL.txt` and `licenses/SIL-OFL-1.1.txt`.

## Licenses

- Peripheral Hub: MIT — [LICENSE](LICENSE)
- Third-party components: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- License text copies: [`licenses/`](licenses/)
