# AULA F99 Pro support

OpenMouse supports the AULA F99 Pro through its 2.4 GHz receiver (`3554:FA09`).
The receiver uses HID report `0x13`, with 20-byte frames, 14-byte fragments,
and an additive checksum. This is a separate protocol from the wired `258A:010C`
feature-report interface and from the HERO 68 XS Wireless8K protocol.

The driver reads the F99 Pro identity, battery status, and 128-byte lighting
page. It can update the global lighting effect, brightness, and speed. Each
write re-reads the page, preserves fields the UI does not edit, and checks the
full page read-back before reporting success.

Key remapping, macros, and per-key RGB are not exposed through the 2.4 GHz
receiver. This support is limited to the receiver path and does not claim wired
F99 Pro support. The protocol is documented from public device measurements in
[`xx12ek/aula-f99-pro-hub`](https://github.com/xx12ek/aula-f99-pro-hub),
independently implemented here, and still needs validation against an F99 Pro
on the OpenMouse WebHID driver.
