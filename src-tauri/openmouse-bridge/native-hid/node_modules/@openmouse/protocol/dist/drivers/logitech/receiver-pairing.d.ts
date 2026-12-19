/**
 * What a Logitech receiver says is paired on each of its slots.
 *
 * A receiver exposes the same VID/PID, name and HID++ collections whether a
 * keyboard or a mouse is paired, so drivers cannot tell from the descriptors
 * which one is behind it. The receiver itself can: its pairing table records
 * each slot's device kind. Reading it is one HID++ 1.0 long-register read per
 * slot, answered from the receiver's own memory, so it works while the paired
 * device is asleep and never talks to the device.
 *
 * Register 0x2B5 (receiver info), read with sub-ID 0x83 on device 0xFF:
 * - Unifying and LIGHTSPEED: sub-register 0x20 + slot - 1, kind in byte 7.
 * - Bolt: sub-register 0x50 + slot, kind in byte 1.
 * Bytes count from the echoed sub-register; the kind is the low nibble.
 * Layout as Solaar reads it (lib/logitech_receiver/receiver.py).
 */
export type LogitechDeviceKind = "unknown" | "keyboard" | "mouse" | "numpad" | "presenter" | "remote" | "trackball" | "touchpad" | "tablet" | "gamepad" | "joystick" | "headset";
export interface LogitechReceiverPairing {
    /** HID++ device index of the slot, 1..6. */
    slot: number;
    kind: LogitechDeviceKind;
}
export declare const RECEIVER_PAIRING_SLOTS: readonly [1, 2, 3, 4, 5, 6];
/** The receiver answers from its own memory; a missing answer means it never will. */
export declare const RECEIVER_PAIRING_TIMEOUT_MS = 500;
/** Sub-register holding one slot's pairing information. */
export declare function receiverPairingSubRegister(productId: number, slot: number): number;
/** The short request that reads one slot's pairing information (report 0x10 body). */
export declare function encodeReceiverPairingRequest(productId: number, slot: number): Uint8Array<ArrayBuffer>;
/** One slot's answer: its kind, an empty slot, or an error that says nothing. */
export type ReceiverPairingReply = LogitechDeviceKind | "empty" | "failed";
/**
 * Decode a reply to `encodeReceiverPairingRequest`, given without its report
 * id. Returns the slot's kind for a pairing reply, `"empty"` or `"failed"` for
 * an HID++ 1.0 error on the register, and `undefined` for any other report.
 */
export declare function decodeReceiverPairingReply(productId: number, slot: number, reportId: number, report: Uint8Array): ReceiverPairingReply | undefined;
/** Kinds that are pointing devices the mouse drivers serve. */
export declare function isPointingKind(kind: LogitechDeviceKind): boolean;
/**
 * Read every pairing slot of a Logitech receiver.
 *
 * `interfaces` are the authorized HID interfaces of one receiver (on Windows,
 * WebHID returns the short and long HID++ collections as separate devices and
 * the long reply arrives on the long one). Interfaces this call opened are
 * closed again; one that was already open is left open.
 *
 * The result is all or nothing. It resolves `null`, so the caller keeps its
 * descriptor-level guess, whenever the table cannot be read in full: a slot
 * that does not answer in time, an error that does not mean "empty", a send
 * that fails or hangs, a receiver that cannot be opened (an older Nano
 * receiver), or one where every slot is empty, which looks the same as a
 * receiver without the register. A list is never partial.
 */
export declare function readLogitechReceiverPairings(interfaces: readonly HIDDevice[], timeoutMs?: number): Promise<LogitechReceiverPairing[] | null>;
//# sourceMappingURL=receiver-pairing.d.ts.map