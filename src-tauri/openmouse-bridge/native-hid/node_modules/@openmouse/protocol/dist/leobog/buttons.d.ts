/**
 * LEOBOG GM3 button assignment table.
 *
 * The vendor application writes the whole table with command pair `01 00`
 * (80 payload bytes, four per slot) every time the user changes one binding;
 * a Frida capture of `OemDrv.exe` on 2026-10-26 shows the full table re-sent
 * per edit. Unlike the `44 00` configuration block there is **no read
 * command**: a read-only sweep of commands `00`-`0E` returns either the
 * previous reply buffer or a HID timeout, writing the table changes nothing
 * inside the readable 400-byte block, and the vendor app itself only ever
 * issues `HidD_GetFeature` for `44 00` — its UI is filled from the local cache
 * at `%LOCALAPPDATA%\BYCOMBO4\LEOBOG Gm3\profile.dct`. Callers therefore have
 * to keep their own model of the current table.
 *
 * A binding is four bytes. Category `01` is a mouse action and carries
 * `<button> <mode> <parameter>`: mode `00` is the rapid-fire action whose
 * parameter is the fire count/interval, and modes `02`/`03` are multi-click.
 * Category `02` is a HID Consumer usage in bytes 2-3, big endian; category
 * `05` is one of the vendor's mouse functions and `00 00 00 00` is disabled.
 *
 * Everything marked "verified" below was captured by selecting that exact
 * label in the vendor UI while watching the `01 00` frames. See
 * `docs/leobog-gm3-buttons.md` for the full evidence trail.
 */
/** Payload bytes the `01`/`00` command carries. */
export declare const LEOBOG_GM3_BUTTON_TABLE_LENGTH = 80;
export declare const LEOBOG_GM3_BUTTON_COMMAND = 1;
export declare const LEOBOG_GM3_BUTTON_SUBCOMMAND = 0;
/** Four bytes per slot. */
export declare const LEOBOG_GM3_BUTTON_BYTES = 4;
/**
 * Wire slot order. The vendor numbers middle as 2 and right as 3, the
 * opposite of the usual convention, and this order is what the device stores.
 */
export declare const LEOBOG_GM3_BUTTON_NAMES: readonly ["Left", "Middle", "Right", "Forward", "Backward", "DPI"];
export type LeobogGm3ButtonName = (typeof LEOBOG_GM3_BUTTON_NAMES)[number];
export type LeobogGm3ButtonCode = readonly [number, number, number, number];
/** Category byte values used by the table. */
export declare const LEOBOG_GM3_BUTTON_CATEGORY: {
    readonly disabled: 0;
    readonly mouse: 1;
    readonly consumer: 2;
    readonly mouseFunction: 5;
};
/**
 * Category `02` wraps a standard HID Consumer usage. The device stores it big
 * endian in bytes 2-3, so `0x018A` (Email) becomes `02 00 01 8A`.
 */
export declare function leobogGm3ConsumerCode(usage: number): LeobogGm3ButtonCode;
export declare const LEOBOG_GM3_DISABLED: LeobogGm3ButtonCode;
/** One selectable action: the label the shared card shows plus its bytes. */
export interface LeobogGm3ButtonAction {
    label: string;
    code: LeobogGm3ButtonCode;
}
/**
 * The actions this model exposes. The vendor binary contains a wider catalog
 * (report rate switch, lighting switch, mode switch, a "common commands"
 * group) but the GM3 application does not offer those for this firmware.
 */
export declare const LEOBOG_GM3_BUTTON_ACTIONS: readonly LeobogGm3ButtonAction[];
/** Factory bindings, from the vendor `MS.ini` plus the live default read. */
export declare const LEOBOG_GM3_DEFAULT_BUTTONS: Readonly<Record<LeobogGm3ButtonName, string>>;
/** Catalog lookup by display label. */
export declare function leobogGm3FindButtonAction(label: string): LeobogGm3ButtonCode | null;
/** Display label for a binding, or null when the catalog cannot name it. */
export declare function leobogGm3ButtonLabel(code: LeobogGm3ButtonCode | null): string | null;
/** Packs slot codes into the 80-byte `01 00` payload, zero-filling the rest. */
export declare function leobogGm3EncodeButtonTable(codes: readonly LeobogGm3ButtonCode[]): Uint8Array;
/** Reads back the first `LEOBOG_GM3_BUTTON_NAMES.length` slots of a payload. */
export declare function leobogGm3DecodeButtonTable(payload: Uint8Array): LeobogGm3ButtonCode[] | null;
//# sourceMappingURL=buttons.d.ts.map