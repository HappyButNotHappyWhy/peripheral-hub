/**
 * LEOBOG GM3 onboard macros.
 *
 * Macros use command pair `03 00`, a different subsystem from the `01 00`
 * button table. Reverse engineered on 2026-10-27 from the vendor application
 * (`OemDrv.exe`) under Frida while a macro was recorded and saved:
 *
 * ```text
 * 04 00 | u16 size | u8 nameBytes | UTF-16LE name | 4-byte step records…
 * ```
 *
 * `size` counts every byte after the two-byte field itself, so a macro with a
 * six-byte name and four steps reports `0x17`. One step is
 *
 * ```text
 * u8 flags | u16 time_ms (big endian) | u8 hid_usage
 * ```
 *
 * where bit 7 of `flags` marks a release and bit 5 marks a mouse button (the
 * code byte is then a HID button number instead of a keyboard usage).
 * `time_ms` is the wait *after* that step, so on a press it is the hold time:
 * the device keeps the key down for it and the host's key-repeat fires for the
 * whole hold. Recording `C`, a pause, then `D` produced
 * `00 00EA 06 | 80 01D5 06 | 00 007D 07 | 80 0000 07`.
 *
 * The vendor keeps its own copy in `%LOCALAPPDATA%\BYCOMBO4\mac.dct` (written
 * on exit) as 12-byte steps holding the Windows virtual-key code rather than
 * the HID usage; the conversion happens when the record is uploaded.
 *
 * Binding a macro to a button reuses the `01 00` table with category `03`:
 * `03 <mode> <count> <slot>`. Key and mouse-button steps are both modelled;
 * the vendor editor's mouse movement and wheel steps have not been captured
 * through the device path yet.
 */
export declare const LEOBOG_GM3_MACRO_COMMAND = 3;
export declare const LEOBOG_GM3_MACRO_SUBCOMMAND = 0;
/** Leading word of a macro record; constant across every capture so far. */
export declare const LEOBOG_GM3_MACRO_RECORD_TAG = 4;
export declare const LEOBOG_GM3_MACRO_STEP_BYTES = 4;
/**
 * `Dev\ms\3311-2\MS.ini` declares `MDNUM=3`, which is the only slot count the
 * vendor files give. The application's panel holds more macros than that, but
 * only the ones with steps are uploaded.
 */
export declare const LEOBOG_GM3_MACRO_SLOTS = 3;
export declare const LEOBOG_GM3_MACRO_MAX_NAME_BYTES = 32;
export declare const LEOBOG_GM3_MACRO_MAX_STEPS = 60;
/** Bit 7 of a step's flag byte marks a key release. */
export declare const LEOBOG_GM3_MACRO_RELEASE_FLAG = 128;
export type LeobogGm3MacroEventType = "keyDown" | "keyUp" | "mouseDown" | "mouseUp";
/**
 * Bit 5 of a step's flag byte marks a mouse-button event; the code byte is
 * then a HID button number instead of a keyboard usage.
 *
 * Measured 2026-10-27 by recording `left click`, then `C`: the record came
 * back as `20 00 8C 01 | A0 02 B0 01 | 00 00 7D 06 | 80 00 00 06`, so the
 * left button is `1` with `0x20` set, and the release carries `0x80 | 0x20`.
 * Only the left button has been measured; the rest follow the HID button
 * order below.
 */
export declare const LEOBOG_GM3_MACRO_MOUSE_FLAG = 32;
export declare const LEOBOG_GM3_MOUSE_BUTTON: {
    readonly left: 1;
    readonly right: 2;
    readonly middle: 3;
    readonly back: 4;
    readonly forward: 5;
};
export type LeobogGm3MouseButton = keyof typeof LEOBOG_GM3_MOUSE_BUTTON;
export interface LeobogGm3MacroStep {
    /**
     * Milliseconds the device waits after this step before running the next one.
     * On a press it is therefore the hold time; 0 means carry straight on.
     */
    delayMs: number;
    event: {
        type: LeobogGm3MacroEventType;
        hidUsage: number;
    };
}
export interface LeobogGm3Macro {
    name: string;
    steps: LeobogGm3MacroStep[];
}
/** Execution modes the vendor dialog offers, and their wire values. */
export declare const LEOBOG_GM3_MACRO_MODE: {
    /** 执行次数 — repeats the macro `count` times. */
    readonly repeat: 1;
    /** 循环直到任意按键按下 — loops until any key is pressed. */
    readonly untilAnyKey: 2;
    /** 循环直到按键松开 — loops until the button is released. */
    readonly untilRelease: 4;
};
export type LeobogGm3MacroMode = typeof LEOBOG_GM3_MACRO_MODE[keyof typeof LEOBOG_GM3_MACRO_MODE];
/**
 * Builds the `03 00` payload for one macro. The name is UTF-16LE, matching the
 * vendor capture byte for byte.
 */
export declare function leobogGm3EncodeMacroRecord(name: string, steps: readonly LeobogGm3MacroStep[]): Uint8Array;
/** Which event a step's flag byte describes. */
export declare function leobogGm3MacroEventType(flags: number): LeobogGm3MacroEventType;
/** Reads a `03 00` payload back; returns null when the shape does not match. */
export declare function leobogGm3DecodeMacroRecord(payload: Uint8Array): LeobogGm3Macro | null;
/**
 * The four-byte table entry that runs a macro: `03 <mode> <count> <slot>`.
 * Measured with 执行次数 1 → `03 01 01 00`, 执行次数 7 → `03 01 07 00`,
 * 循环直到任意按键按下 → `03 02 01 00`, 循环直到按键松开 → `03 04 01 00`.
 */
export declare function leobogGm3MacroBindingCode(slot: number, mode?: LeobogGm3MacroMode, count?: number): readonly [number, number, number, number];
/** True when a table entry is a macro binding. */
export declare function leobogGm3IsMacroBinding(code: readonly number[]): boolean;
//# sourceMappingURL=macros.d.ts.map