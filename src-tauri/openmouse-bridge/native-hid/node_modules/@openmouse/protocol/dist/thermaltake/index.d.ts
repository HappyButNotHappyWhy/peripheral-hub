/**
 * Tt eSPORTS (Thermaltake) Iris Optical RGB (`264a:1019`), including the
 * Hatsune Miku Edition, which is the same mouse in a different shell and
 * enumerates with the same IDs and product string.
 *
 * Framing comes from a static decode of the vendor's "Command Center Pro"
 * (Iris module, HIDLib) and was checked read-only against a Miku Edition
 * (firmware byte 0x80, bcdDevice 0x6901) before any write:
 *
 * - Everything goes through one top-level collection on interface 1 with
 *   usage page 0x08 (LED), usage 0x4B. Every feature report on it is 2052
 *   bytes after the report id.
 * - Report 0x0C carries commands. `C4 xx` are actions (`C4 08` firmware,
 *   `C4 0C p` select profile p for reading, `C4 10` open a flash write,
 *   `C4 00` close it), `DF 0D` reads the profile register and `DE 0D` writes
 *   it. The reply to a 0x0C read starts with the status byte 0xB0 where the
 *   report id would be.
 * - Report 0x05 is a whole 2048-byte onboard profile:
 *   `[status 0xB0 on read / 0x00 on write, profile, checksum, data[2048], pad]`.
 *   The checksum makes bytes 3..2052 sum to zero modulo 256.
 *
 * Profile layout (offsets into the 2048 data bytes):
 *
 * | Offset | Meaning |
 * | --- | --- |
 * | 0 | Polling code: 8 = 125 Hz, 4 = 250, 2 = 500, 1 = 1000, 0x10 = 1500, 0 = 2000 |
 * | 2 | Bit 7: angle snapping |
 * | 4 | Button response (debounce): `ms - 7`, 1..25 for 8..32 ms |
 * | 8 | High nibble: number of DPI stages (1..4); low nibble: active stage |
 * | 9..12 | DPI per stage in hundreds (1..50, so 100..5000) |
 * | 160..1898 | Lighting |
 * | 2001.. | Profile name, length byte then UTF-16LE |
 */
export declare const THERMALTAKE_VENDOR_ID = 9802;
export declare const THERMALTAKE_IRIS_PRODUCT_ID = 4121;
export declare const THERMALTAKE_PRODUCT_NAMES: ReadonlyMap<number, string>;
export declare const THERMALTAKE_PRODUCT_IDS: readonly number[];
/** The configuration collection: LED page, Generic Indicator usage. */
export declare const THERMALTAKE_CONFIG_USAGE_PAGE = 8;
export declare const THERMALTAKE_CONFIG_USAGE = 75;
export declare const THERMALTAKE_REPORT_ID: {
    readonly command: 12;
    readonly profile: 5;
};
/** Bytes after the report id in every feature report on the config collection. */
export declare const THERMALTAKE_REPORT_SIZE = 2052;
/** Status byte the mouse puts in front of a successful reply. */
export declare const THERMALTAKE_STATUS_OK = 176;
export declare const THERMALTAKE_PROFILE_COUNT = 5;
export declare const THERMALTAKE_PROFILE_SIZE = 2048;
export declare const THERMALTAKE_PROFILE_OFFSET: {
    readonly polling: 0;
    readonly angleSnapping: 2;
    readonly debounce: 4;
    readonly dpiLevels: 8;
    readonly dpiTable: 9;
};
export declare const THERMALTAKE_DPI_MIN = 100;
export declare const THERMALTAKE_DPI_MAX = 5000;
export declare const THERMALTAKE_DPI_STEP = 100;
export declare const THERMALTAKE_DPI_MAX_STAGES = 4;
export declare const THERMALTAKE_DEBOUNCE_MIN_MS = 8;
export declare const THERMALTAKE_DEBOUNCE_MAX_MS = 32;
/** Polling code to rate, in the order the vendor slider lists them. */
export declare const THERMALTAKE_POLLING_CODES: ReadonlyArray<readonly [number, number]>;
export declare const THERMALTAKE_POLLING_RATES: readonly number[];
/** A 0x0C command payload, zero-padded to the report size. */
export declare function thermaltakeEncodeCommand(bytes: readonly number[]): Uint8Array<ArrayBuffer>;
export declare const thermaltakeCommands: {
    readonly readFirmware: () => Uint8Array<ArrayBuffer>;
    /** Select a profile; the next 0x05 read returns it. */
    readonly readProfile: (profile: number) => Uint8Array<ArrayBuffer>;
    readonly beginWrite: () => Uint8Array<ArrayBuffer>;
    readonly endWrite: () => Uint8Array<ArrayBuffer>;
    readonly readActiveProfile: () => Uint8Array<ArrayBuffer>;
    readonly writeActiveProfile: (profile: number) => Uint8Array<ArrayBuffer>;
};
/**
 * A reply laid out as the vendor tool sees it: index 0 is the report id slot,
 * then the 2052 report bytes. Transports differ: WebHID keeps the leading
 * byte (2053 bytes), others drop it, and OpenMouse Bridge also stops where
 * the device's transfer ended (7 bytes for a 0x0C reply, 2051 for a profile).
 * Anything shorter than the full report is taken to start after the id slot
 * and is zero-padded. Null for an empty or oversized reply.
 */
export declare function thermaltakeNormalizeReply(reportId: number, reply: Uint8Array): Uint8Array | null;
/**
 * The mouse interface (interface 0, Generic Desktop Mouse) carries a second,
 * unnumbered 8-byte vendor feature report (page 0xFF00, usage 0x80). Unlike
 * the config collection it declares real items, so Chrome on Windows exposes
 * it, and the firmware feeds it to the same command parser: `C4 08`, `DF xx`
 * and `DE 0D` answer there exactly as on report 0x0C, truncated to 8 bytes.
 * Profile blocks need the 2052-byte report and cannot travel this way.
 */
export declare const THERMALTAKE_SHORT_REPORT_ID = 0;
export declare const THERMALTAKE_SHORT_REPORT_SIZE = 8;
export declare const THERMALTAKE_SHORT_USAGE_PAGE = 65280;
export declare const THERMALTAKE_SHORT_USAGE = 128;
/** The first 8 bytes of a command, for the short channel. */
export declare function thermaltakeShortCommand(payload: Uint8Array): Uint8Array<ArrayBuffer>;
/** Which report a command reply came back on. */
export type ThermaltakeChannel = "config" | "short";
/** Firmware byte from a `C4 08` reply (`B0 55 AA <version>`), or null. */
export declare function thermaltakeDecodeFirmware(reply: Uint8Array, channel?: ThermaltakeChannel): number | null;
/** Zero-based active profile from a `DF 0D` reply, or null when it does not look like one. */
export declare function thermaltakeDecodeActiveProfile(reply: Uint8Array, channel?: ThermaltakeChannel): number | null;
/** Two's complement of the byte sum, so the block plus checksum sums to zero. */
export declare function thermaltakeChecksum(data: Uint8Array): number;
/**
 * The 2048 profile bytes of a 0x05 reply, or null when the status, profile
 * index or checksum is wrong.
 */
export declare function thermaltakeDecodeProfile(reply: Uint8Array, profile: number): Uint8Array | null;
/** 0x05 write payload for a whole profile: `[0, profile, checksum, data, 0]`. */
export declare function thermaltakeEncodeProfileWrite(profile: number, data: Uint8Array): Uint8Array<ArrayBuffer>;
export interface ThermaltakeSettings {
    /** Null for a polling code the vendor tool does not offer. */
    pollingRateHz: number | null;
    /** Enabled stages, in order. */
    dpiStages: number[];
    /** All four stored stage values, enabled or not. */
    dpiTable: number[];
    /** Zero-based, inside `dpiStages`. */
    activeDpiStage: number;
    angleSnapping: boolean;
    /** Null for a stored value outside 8..32 ms. */
    debounceMs: number | null;
}
export declare function thermaltakePollingCodeToHz(code: number): number | null;
export declare function thermaltakeHzToPollingCode(hz: number): number;
/** Nearest DPI the mouse can store, inside 100..5000 in steps of 100. */
export declare function thermaltakeNearestDpi(dpi: number): number;
export declare function thermaltakeDecodeSettings(data: Uint8Array): ThermaltakeSettings;
export interface ThermaltakeSettingsPatch {
    pollingRateHz?: number;
    /** Replaces the enabled stages; 1..4 values. */
    dpiStages?: readonly number[];
    activeDpiStage?: number;
    angleSnapping?: boolean;
    debounceMs?: number;
}
/**
 * A copy of `data` with the patch applied. Bytes the patch does not cover,
 * including unknown ones, are kept as they are.
 */
export declare function thermaltakeApplySettings(data: Uint8Array, patch: ThermaltakeSettingsPatch): Uint8Array<ArrayBuffer>;
//# sourceMappingURL=index.d.ts.map