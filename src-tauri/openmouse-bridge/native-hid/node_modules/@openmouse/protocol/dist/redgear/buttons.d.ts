/** Report-4 button records: vendor API captures plus static formatter 0x40426e. */
export declare const X13_BUTTON_NAMES: readonly ["Left", "Right", "Middle", "DPI", "Forward", "Back"];
export declare const X13_BUTTON_ACTIONS: readonly ["Left click", "Right click", "Middle click", "Back", "Forward", "DPI cycle"];
export declare function redgearDecodeButtons(payload: Uint8Array): {
    buttonMappings: Record<string, string>;
    fixedButtons: string[];
};
/** Replace only one same-length standard record. Macro/unknown slots cannot be overwritten. */
export declare function redgearEncodeButton(payload: Uint8Array, button: string, action: string): Uint8Array;
//# sourceMappingURL=buttons.d.ts.map