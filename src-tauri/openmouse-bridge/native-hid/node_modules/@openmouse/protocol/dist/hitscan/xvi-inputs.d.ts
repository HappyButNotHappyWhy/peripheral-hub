/**
 * Hitscan web protocol input codecs: button actions, macro event streams and
 * the GBK names shared by profiles and macros.
 *
 * Recovered from `hitscan-input-codec.js` and `hitscan-inputs.js` in release
 * `1.0.15-fe600431` of control.hitscan.com. Key names use the browser's
 * `KeyboardEvent.code` vocabulary, exactly like the vendor codec, and are
 * encoded as USB HID keyboard usage ids. Only the vendor's confirmed event
 * categories are emitted; anything else stays a raw custom binding.
 */
type Bytes = Uint8Array | readonly number[];
/** `KeyboardEvent.code` → USB HID keyboard usage id, from the vendor codec. */
export declare const HITSCAN_XVI_KEY_CODES: Readonly<Record<string, number>>;
export declare const HITSCAN_XVI_MODIFIER_CODES: Readonly<Record<string, number>>;
export declare const HITSCAN_XVI_MOUSE_BITS: Readonly<Record<string, number>>;
/** Button function ids and payloads the vendor's `simple` table names. */
export declare const HITSCAN_XVI_SIMPLE_ACTIONS: Readonly<Record<string, {
    functionId: number;
    data: readonly number[];
}>>;
/** Function id 1 payloads; 16/17 are scroll up/down, not macro modes. */
export declare const HITSCAN_XVI_MOUSE_ACTIONS: Readonly<Record<string, number>>;
/** Function id 5 payloads, two bytes big-endian. */
export declare const HITSCAN_XVI_MEDIA_CODES: Readonly<Record<string, number>>;
export declare const HITSCAN_XVI_MEDIA_LABELS: Readonly<Record<string, string>>;
export type HitscanXviButtonAction = {
    kind: "mouse";
    button: keyof typeof HITSCAN_XVI_MOUSE_ACTIONS;
} | {
    kind: "simple";
    action: keyof typeof HITSCAN_XVI_SIMPLE_ACTIONS;
} | {
    kind: "media";
    media: keyof typeof HITSCAN_XVI_MEDIA_CODES;
} | {
    kind: "key";
    key: string;
    modifiers: number;
} | {
    kind: "dpiLock";
    dpi: number;
} | {
    kind: "macro";
    macro: number;
    runMode: "count" | "once" | "held" | "toggle";
    runCount: number;
} | {
    kind: "custom";
    functionId: number;
    data: number[];
};
export interface HitscanXviButtonBinding {
    functionId: number;
    data: number[];
}
export declare function hitscanXviEncodeButtonAction(action: HitscanXviButtonAction): HitscanXviButtonBinding;
export declare function hitscanXviDecodeButtonAction(binding: HitscanXviButtonBinding): HitscanXviButtonAction;
/** Labels the shared remapper can offer and write back. Keys, macros and raw ids stay fixed. */
export declare const HITSCAN_XVI_BUTTON_LABELS: ReadonlyArray<readonly [string, HitscanXviButtonAction]>;
export declare function hitscanXviButtonActionForLabel(label: string): HitscanXviButtonAction | null;
export declare function hitscanXviButtonLabel(action: HitscanXviButtonAction): string;
export declare function hitscanXviIsLeftClick(action: HitscanXviButtonAction): boolean;
export type HitscanXviMacroEvent = {
    type: "delay";
    ms: number;
} | {
    type: "down" | "up";
    key: string;
};
/** Exact event stream bytes; throws when the sequence cannot be represented. */
export declare function hitscanXviEncodeMacroEvents(events: readonly HitscanXviMacroEvent[]): Uint8Array<ArrayBuffer>;
export declare function hitscanXviDecodeMacroEvents(bytes: Bytes): HitscanXviMacroEvent[] | null;
/** GBK bytes for a profile or macro name; 56 bytes maximum. */
export declare function hitscanXviEncodeGbkName(name: string): Uint8Array<ArrayBuffer>;
/**
 * Decodes a device name. The vendor's default-name marker is UTF-16LE; other
 * names are GBK. Trailing NUL padding is ignored; invalid bytes return null.
 */
export declare function hitscanXviDecodeGbkName(bytes: Bytes): string | null;
export {};
//# sourceMappingURL=xvi-inputs.d.ts.map