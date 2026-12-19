/**
 * LEOBOG GM3 (SinoWealth) wire format.
 *
 * The 2.4 GHz receiver identifies as `258a:0138`; the wired path is
 * `258a:0136` per the vendor driver's `Dev/ms/3311-2/MS.ini`. The vendor
 * configuration app talks to the `0xff02:0x0002` collection with 520-byte
 * feature reports.
 *
 * Two queries are implemented so far, both on report 9:
 *
 * - battery: command pair `09 09`, byte 8 of the response is the percentage
 * - link: command pair `07 00`, byte 8 is 1 while the mouse answers the
 *   receiver and 0 once the mouse has gone to sleep. The 2.4 GHz receiver
 *   keeps answering the battery query from its last reading in that state, so
 *   the link flag is what tells a live percentage from a stale one.
 *
 * Requests are 520-byte feature reports framed as
 * `09 <checksum> <command> <sub-command> 01 00 <length> 00 <payload…>`. The
 * length at bytes 6-7 is the number of payload bytes the device should return
 * and the checksum is the low byte of the sum of every byte from index 2 on.
 */
export * from "./onboard.js";
export * from "./buttons.js";
export * from "./macros.js";
export interface LeobogGm3Product {
    name: string;
    connection: "Wired" | "Wireless";
    /** True only after the exact PID and path were exercised on hardware. */
    verified: boolean;
}
export declare const LEOBOG_GM3_VENDOR_ID = 9610;
export declare const LEOBOG_GM3_WIRED_PRODUCT_ID = 310;
export declare const LEOBOG_GM3_RECEIVER_PRODUCT_ID = 312;
export declare const LEOBOG_GM3_PRODUCTS: ReadonlyMap<number, LeobogGm3Product>;
export declare const LEOBOG_GM3_PRODUCT_IDS: readonly number[];
/** Vendor collection used by the 520-byte battery query. */
export declare const LEOBOG_GM3_USAGE_PAGE = 65282;
export declare const LEOBOG_GM3_USAGE = 2;
export declare const LEOBOG_GM3_POWER_REPORT_ID = 9;
export declare const LEOBOG_GM3_POWER_COMMAND = 9;
export declare const LEOBOG_GM3_POWER_PACKET_LENGTH = 520;
export declare const LEOBOG_GM3_POWER_LEVEL_OFFSET = 8;
/** Command pair used by the vendor app's `GetOnline` query (`07 00`). */
export declare const LEOBOG_GM3_LINK_REPORT_ID = 9;
export declare const LEOBOG_GM3_LINK_COMMAND = 7;
export declare const LEOBOG_GM3_LINK_SUBCOMMAND = 0;
export declare const LEOBOG_GM3_LINK_STATE_OFFSET = 8;
/**
 * The onboard configuration block: `44 00` reads it and `04 00` writes it
 * back, both with 400 payload bytes. The vendor application reads the block,
 * edits the one field the user changed and writes the whole thing back, which
 * is why the driver does the same instead of sending single-purpose writes.
 */
export declare const LEOBOG_GM3_CONFIG_READ_COMMAND = 68;
export declare const LEOBOG_GM3_CONFIG_WRITE_COMMAND = 4;
export declare const LEOBOG_GM3_CONFIG_SUBCOMMAND = 0;
/**
 * Builds one 520-byte vendor frame. `payload` follows the eight header bytes
 * and doubles as the reply length the device is asked for.
 */
export declare function leobogGm3BuildRequest(command: number, subCommand: number, payload?: Uint8Array): Uint8Array;
/**
 * The captured battery frame, report id included. WebHID callers send
 * `frame.subarray(1)` because `sendFeatureReport` carries the report id
 * separately.
 */
export declare function leobogGm3BuildPowerRequest(): Uint8Array;
/** The vendor app's `GetOnline` frame: one payload byte, no arguments. */
export declare function leobogGm3BuildLinkRequest(): Uint8Array;
/**
 * The read request carries a zeroed 400-byte payload: the vendor application
 * fills the length field with the number of bytes it wants back, and the
 * device rejects the command with a HID timeout when the length is wrong.
 */
export declare function leobogGm3BuildConfigReadRequest(): Uint8Array;
export declare function leobogGm3BuildConfigWriteRequest(payload: Uint8Array): Uint8Array;
/**
 * The button-table write. The vendor application sends this 80-byte payload
 * as command pair `01 00` before every save. Unlike the block commands it is
 * fire-and-forget: the device does not answer a matching reply, so callers
 * must not wait for one.
 */
export declare function leobogGm3BuildButtonRequest(payload: Uint8Array): Uint8Array;
/**
 * One macro upload. The payload is the `03 00` record built by
 * `leobogGm3EncodeMacroRecord`; like the button table this command is
 * fire-and-forget.
 */
export declare function leobogGm3BuildMacroRequest(payload: Uint8Array): Uint8Array;
/** Pulls the 400-byte block out of a `44 00` answer, or null on a mismatch. */
export declare function leobogGm3ParseConfig(response: Uint8Array): Uint8Array | null;
/** Accepts answers with or without the leading report id, as WebHID varies by platform. */
export declare function leobogGm3NormaliseResponse(response: Uint8Array): Uint8Array;
/** Returns battery percent, or null for a mismatch/truncated/out-of-range answer. */
export declare function leobogGm3ParsePower(response: Uint8Array): number | null;
/**
 * Returns true while the mouse answers the receiver, false once it is asleep,
 * and null for a mismatched or unexpected reply. The vendor application shows
 * its "please connect your device" page for the false case.
 *
 * The captured link answer is `09 09 07 00 01 00 01 00 01`, whose checksum
 * byte is itself 0x09. A platform that strips the report id therefore looks
 * exactly like one that keeps it, so both alignments are tried.
 */
export declare function leobogGm3ParseLink(response: Uint8Array): boolean | null;
//# sourceMappingURL=index.d.ts.map