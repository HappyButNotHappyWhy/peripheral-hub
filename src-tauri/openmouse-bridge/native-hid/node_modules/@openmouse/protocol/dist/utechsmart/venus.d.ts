export declare const UTECHSMART_VENUS_VENDOR_ID = 1241;
export declare const UTECHSMART_VENUS_PRODUCT_ID = 64597;
export declare const UTECHSMART_VENUS_INTERFACE = 2;
export declare const UTECHSMART_VENUS_CONFIG_USAGE_PAGE = 65440;
export declare const UTECHSMART_VENUS_CONFIG_USAGE = 1;
export declare const UTECHSMART_VENUS_REPORT_ID = 2;
export declare const UTECHSMART_VENUS_REPORT_SIZE = 16;
export declare const UTECHSMART_VENUS_LONG_REPORT_ID = 3;
export declare const UTECHSMART_VENUS_LONG_REPORT_SIZE = 64;
export declare const UTECHSMART_VENUS_MAX_READ = 56;
export declare const UTECHSMART_VENUS_MAX_WRITE = 8;
export declare const UTECHSMART_VENUS_PROFILE_COUNT = 5;
export declare const UTECHSMART_VENUS_MAX_STAGES = 10;
export declare const UTECHSMART_VENUS_BUTTON_COUNT = 20;
export declare const UTECHSMART_VENUS_ACTIVE_PROFILE_ADDRESS = 44;
export declare const UTECHSMART_VENUS_PROFILE_BASES: readonly [64, 256, 432, 608, 784];
export declare const UTECHSMART_VENUS_BUTTON_BASES: readonly [128, 320, 496, 672, 848];
export declare const UTECHSMART_VENUS_POLLING_RATES: readonly [125, 250, 500, 1000];
/** Hardware-confirmed F2 request, full 16-byte frame including report ID. */
export declare function utechsmartVenusEncodeRead(address: number, length: number): Uint8Array;
/** Which GET_FEATURE report follows F2: 2 for <=8 bytes, otherwise 3 (<=56). */
export declare function utechsmartVenusReadReportId(length: number): 2 | 3;
/**
 * Hardware-confirmed bare F3 write. Byte 5 stays zero; no checksum or ACK.
 * Bounds check is numeric only, NOT an address allowlist: unmapped addresses
 * can STALL the device. Prefer the scoped write planner over arbitrary writes.
 */
export declare function utechsmartVenusEncodeWrite(address: number, data: ArrayLike<number>): Uint8Array;
/**
 * Validate FC55's header and return a copy of the data. Accepts full reports or
 * report-ID-stripped bodies. The unreliable echo-low byte is deliberately ignored
 * even for odd addresses. Status checking may be disabled for unknown firmware.
 */
export declare function utechsmartVenusDecodeRead(answer: Uint8Array, address: number, length: number, options?: {
    validateStatus?: boolean;
}): Uint8Array;
export type UtechsmartVenusControl = "enter" | "buttons" | "dpi" | "led" | "exit";
/** UNVERIFIED F1 meanings from the Linux tool. No reset command is exposed. */
export declare function utechsmartVenusEncodeControl(control: UtechsmartVenusControl): Uint8Array;
/** Hardware-verified F5 session bracket: 0 before settings writes, 1 after apply.
 * F5 is NOT a polling divisor. Readback confirms stored codes, not effective Hz.
 */
export declare function utechsmartVenusEncodeSession(state: 0 | 1): Uint8Array;
/** Official software's settings apply, also verified in the polling sequence.
 * Its broader commit/persistence semantics remain unverified. The legacy F1
 * control encoder calls this code "led" based on an unreliable Linux tool.
 */
export declare function utechsmartVenusEncodeApply(): Uint8Array;
/** Hardware-observed profile block; indexes throughout this API are zero-based. */
export declare function utechsmartVenusProfileAddress(profile: number): number;
/** Polling word is [vendor code (1000 / labeled Hz), unknown] at 0x32 + 2p.
 * Stored codes are verified; effective Hz has not been measured.
 */
export declare function utechsmartVenusPollAddress(profile: number): number;
/** Six-byte stage record [flag, code, range, unknown, unknown, unknown]. */
export declare function utechsmartVenusStageAddress(profile: number, stage: number): number;
/** Only slots 0-19, never the four trailing records or FF sentinel. */
export declare function utechsmartVenusButtonAddress(profile: number, slot: number): number;
/** Vendor label policy: x1, x2, x3, then the special 16400 cap/label. */
export declare const UTECHSMART_VENUS_DPI_LABELS: readonly number[];
export interface UtechsmartVenusDpiCode {
    dpi: number;
    value: number;
    range: 0 | 1 | 4;
}
/** Snap to nearest vendor label (lower wins ties); reject outside 200-16400. */
export declare function utechsmartVenusEncodeDpi(dpi: number): UtechsmartVenusDpiCode;
/**
 * Known-code lookup plus M724's 400/9 fallback rounded to 10 after scaling.
 * Range 4 triples; unknown ranges use x1 like the sibling, without throwing.
 * Status retains the raw code/range, so this fallback is not a semantic claim.
 */
export declare function utechsmartVenusDecodeDpi(value: number, range: number): number;
/** Only FC55-observed actions; fire key and unsupported actions stay raw. */
export declare const UTECHSMART_VENUS_BUTTON_ACTIONS: ReadonlyArray<readonly [string, readonly number[]]>;
export type UtechsmartVenusButtonAction = {
    kind: "action";
    name: string;
} | {
    kind: "key";
    usage: number;
} | {
    kind: "combo";
    modifiers: number;
    usage: number;
} | {
    kind: "raw";
    bytes: Uint8Array;
};
/** Decode exactly four bytes; noncanonical and unknown actions round-trip raw. */
export declare function utechsmartVenusDecodeButtonAction(value: ArrayLike<number>): UtechsmartVenusButtonAction;
/** Preserve raw records; standard HID modifier bitmask includes right-side bits. */
export declare function utechsmartVenusEncodeButtonAction(action: UtechsmartVenusButtonAction): Uint8Array;
/** Shared Holtek naming, extended for keypad and standard right modifiers. */
export declare function utechsmartVenusButtonActionName(action: UtechsmartVenusButtonAction): string;
/** Contiguous memory excerpt; address is the absolute address of data[0]. */
export interface UtechsmartVenusMemory {
    address: number;
    data: Uint8Array;
}
export interface UtechsmartVenusStage {
    dpi: number;
    value: number;
    range: number;
    raw: Uint8Array;
    /** Known code and range; false when DPI uses a fallback. */
    exact: boolean;
}
export interface UtechsmartVenusProfile {
    index: number;
    pollingHz: number | null;
    pollingCode: number;
    currentStage: number;
    stages: UtechsmartVenusStage[];
    buttons: UtechsmartVenusButtonAction[];
}
export interface UtechsmartVenusStatus {
    activeProfile: number;
    profiles: UtechsmartVenusProfile[];
}
/** Decode only observed settings, not LED/calibration memory. Requires all five profiles. */
export declare function utechsmartVenusDecodeStatus(memory: UtechsmartVenusMemory): UtechsmartVenusStatus;
export type UtechsmartVenusChange = {
    kind: "dpi";
    profile: number;
    stage: number;
    dpi: number;
} | {
    kind: "currentStage";
    profile: number;
    stage: number;
} | {
    kind: "polling";
    profile: number;
    hz: number;
} | {
    kind: "button";
    profile: number;
    slot: number;
    action: UtechsmartVenusButtonAction;
};
/**
 * Plan ONE change using current readback. Returns no frames for a no-op, otherwise
 * one minimal contiguous F3 span (<=4 bytes), except polling always writes its
 * full two-byte word with byte 1 preserved. Never mutates the excerpt, changes
 * unknown bytes, enables extra stages, touches trailing wheel records, or emits
 * F1/F5 automatically. A stage change requires its four-byte profile header plus
 * the six-byte stage record; button edits require count+slot; polling needs two
 * bytes. Refresh readback before planning and verify again after applying.
 * Bare button/DPI writes were confirmed. Polling requires the caller to bracket
 * F3 with F5 0/1 and send settings apply; polling replug persistence is untested.
 */
export declare function utechsmartVenusPlanWrite(memory: UtechsmartVenusMemory, change: UtechsmartVenusChange): Uint8Array[];
//# sourceMappingURL=venus.d.ts.map