/** USB keyboard usages offered by Launcher's receiver keyboard editor. */
export declare const KEYCHRON_RECEIVER_KEYS: ReadonlyArray<readonly [string, number]>;
export declare const KEYCHRON_RECEIVER_MODIFIERS: readonly ["Ctrl", "Shift", "Alt", "Win", "RightCtrl", "RightShift", "RightAlt", "RightWin"];
/** Receiver EFunKey.Keyboard (2): modifier bitmask followed by USB usages. */
export declare function encodeReceiverKeys(action: string): number[] | null;
export declare function decodeReceiverKeys(bytes: Uint8Array): string | null;
//# sourceMappingURL=receiver-keys.d.ts.map