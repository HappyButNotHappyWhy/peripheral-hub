export declare const X11_QUERY_REPORT_ID = 160;
export declare const X11_POWER_REPORT_ID = 5;
export declare const X11_POLLING_REPORT_ID = 6;
export declare const X11_BUTTON_REPORT_ID = 8;
export declare const X11_MACRO_REPORT_ID = 9;
export declare const X11_VERSION_REPORT_ID = 11;
/** Length byte each report carries at offset 1 (its full size on the receiver). */
export declare const X11_REPORT_LENGTHS: Readonly<Record<number, number>>;
export declare const X11_SLEEP_OPTIONS: number[];
export declare const X11_DEBOUNCE_OPTIONS: number[];
export declare const X11_LIGHT_MODES: readonly ["Off", "Static", "Breathing single", "Neon", "Breathing random", "Static DPI", "Breathing DPI"];
export declare const X11_LIGHT_SPEEDS: readonly [1, 2, 3, 4, 5];
export declare const X11_LIGHT_BRIGHTNESS: readonly [13, 25, 38, 50, 63, 75, 88, 100];
export interface X11PowerSettings {
    sleepSeconds: number;
    debounceMs: number;
    deepSleepMinutes: number;
    lightMode: number;
    lightSpeed: number;
    brightness: number;
    color: string;
}
export declare function decodeX11PowerReport(data: Uint8Array): (X11PowerSettings & {
    base: Uint8Array;
}) | null;
export declare function buildX11PowerReport(base: Uint8Array, changes: Partial<X11PowerSettings>, wired?: boolean): Uint8Array<ArrayBuffer>;
export declare const X11_BUTTON_SLOTS: Readonly<Record<string, number>>;
export type X11ButtonAction = readonly [number, number, number];
export declare function decodeX11ButtonReport(data: Uint8Array): X11ButtonAction[] | null;
export declare function buildX11ButtonReport(actions: readonly X11ButtonAction[]): Uint8Array<ArrayBuffer>;
export interface X11MacroEvent {
    usage: number;
    down: boolean;
    delayMs: number;
}
export declare function buildX11MacroReports(slot: number, events: readonly X11MacroEvent[], playback?: number, repeats?: number, name?: string): Uint8Array<ArrayBuffer>[];
/**
 * Payload (report id excluded) asking the firmware to stage `reportId` for
 * reading. The vendor app sends flag 0 for the version report and 1 otherwise.
 */
export declare function buildX11QueryRequest(reportId: number, flag?: number): Uint8Array<ArrayBuffer>;
/**
 * True once a 0xa0 read says the requested report is staged. Accepts the
 * report with its leading id (hidapi, Chrome) or stripped (some adapters);
 * the ready byte is 0 or 1, so a leading 0xa0 can only be the id.
 */
export declare function x11QueryReady(reply: Uint8Array): boolean;
/**
 * Normalise a read-back to its full layout with the leading report id, or
 * null when it does not carry the report's signature (id, then length byte).
 */
export declare function normalizeX11Report(reportId: number, data: Uint8Array): Uint8Array | null;
/** Polling rate in Hz from report 0x06 (`06 09 01 <code> <~code>`), or null. */
export declare function decodeX11PollingReport(data: Uint8Array): number | null;
/** Firmware version from report 0x0b (`0b 08 <hi> <lo>`), e.g. 0x0107, or null. */
export declare function decodeX11FirmwareVersion(data: Uint8Array): number | null;
//# sourceMappingURL=x11-config.d.ts.map