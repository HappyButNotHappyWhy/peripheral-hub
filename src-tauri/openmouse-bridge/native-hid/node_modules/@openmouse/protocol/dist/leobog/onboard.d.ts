/**
 * LEOBOG GM3 onboard configuration block.
 *
 * The vendor application reads this with the `0x44` command (400 payload
 * bytes) and writes it back with `0x04`. Every field below was located by
 * changing exactly one control in the vendor UI, saving, and diffing the
 * block the device answered afterwards:
 *
 * | offset      | meaning                                             |
 * | ----------- | --------------------------------------------------- |
 * | 0           | 0x64 — DPI floor, 100                               |
 * | 1           | 0x18 — DPI ceiling / 1000, 24                       |
 * | 2           | polling-rate index, 1 = 125 Hz … 4 = 1000 Hz        |
 * | 3           | high nibble active stage + 1, low nibble stage count |
 * | 5           | debounce index, 1 = 2 ms … 6 = 12 ms                |
 * | 7, 27       | two identical tables of six little-endian DPI values |
 * | 74          | auto-sleep idle minutes, 0 disables it (vendor: 1-20) |
 * | 76          | battery percentage, as an unsigned byte             |
 *
 * A DPI entry stores `dpi / 100 - 1`, so the factory 800 reads as 7 and the
 * 12000 stage reads as 119. The 26-byte `44 01` records after offset 43 are
 * not decoded; the encoders below copy them through untouched.
 */
/** Payload bytes the `44`/`04` commands carry, after the eight header bytes. */
export declare const LEOBOG_GM3_ONBOARD_LENGTH = 400;
export declare const LEOBOG_GM3_DPI_MIN = 100;
export declare const LEOBOG_GM3_DPI_MAX = 24000;
export declare const LEOBOG_GM3_DPI_STEP = 100;
export declare const LEOBOG_GM3_MAX_DPI_STAGES = 6;
/** Polling rates the vendor dropdown offers, indexed by the byte at offset 2. */
export declare const LEOBOG_GM3_POLLING_RATES: readonly number[];
/** Button debounce steps, indexed by the byte at offset 5. */
export declare const LEOBOG_GM3_DEBOUNCE_OPTIONS: readonly number[];
/** Auto-sleep idle time in minutes; 0 means the mouse never sleeps. */
export declare const LEOBOG_GM3_SLEEP_MINUTES_OFFSET = 74;
/** Highest idle time the vendor slider offers. */
export declare const LEOBOG_GM3_SLEEP_MAX_MINUTES = 20;
/** Battery level the block reports, in percent. */
export declare const LEOBOG_GM3_BATTERY_OFFSET = 76;
export interface LeobogGm3OnboardConfig {
    /** Enabled DPI stages, 1-6, from the low nibble of byte 3. */
    stageCount: number;
    /** Active stage index, 0-based, from the high nibble of byte 3. */
    activeStage: number;
    /** Every stage's DPI value; entries past `stageCount` read as 0. */
    dpiStages: number[];
    pollingRateHz: number;
    debounceMs: number;
    /** Idle minutes before the mouse sleeps; 0 when auto-sleep is off. */
    sleepMinutes: number;
    /**
     * Percent the block reports, or null when it carries none. The receiver
     * fills this in; over the cable it reads 0.
     */
    reportedBatteryPercent: number | null;
}
/**
 * Decodes the block, or null when a field is outside the range the vendor
 * application can produce — that keeps a misread or a future firmware layout
 * from being reported as real settings.
 */
export declare function leobogGm3DecodeOnboard(payload: Uint8Array): LeobogGm3OnboardConfig | null;
/** True when every enabled stage holds the value the DPI table also stores. */
export declare function leobogGm3DpiTablesAgree(payload: Uint8Array): boolean;
export declare function leobogGm3IsDpiValue(dpi: number): boolean;
/** Returns a copy with one stage's DPI changed; both tables are updated. */
export declare function leobogGm3WithDpiStage(payload: Uint8Array, stage: number, dpi: number): Uint8Array;
/**
 * Returns a copy with a different active stage. The vendor application keeps
 * the DPI value of the selected stage untouched, so this only moves the high
 * nibble and leaves the tables alone.
 */
export declare function leobogGm3WithActiveStage(payload: Uint8Array, stage: number): Uint8Array;
/**
 * Returns a copy with a different number of enabled stages. Growing fills the
 * new stages from the last value in the table, matching what the vendor UI
 * shows; shrinking blanks the trailing entries the way the vendor write does.
 */
export declare function leobogGm3WithStageCount(payload: Uint8Array, count: number): Uint8Array;
export declare function leobogGm3WithPollingRate(payload: Uint8Array, hz: number): Uint8Array;
export declare function leobogGm3WithDebounce(payload: Uint8Array, ms: number): Uint8Array;
/**
 * Returns a copy with a different auto-sleep idle time, in minutes; 0 turns
 * auto-sleep off, matching the vendor's own on/off switch.
 */
export declare function leobogGm3WithSleepMinutes(payload: Uint8Array, minutes: number): Uint8Array;
//# sourceMappingURL=onboard.d.ts.map