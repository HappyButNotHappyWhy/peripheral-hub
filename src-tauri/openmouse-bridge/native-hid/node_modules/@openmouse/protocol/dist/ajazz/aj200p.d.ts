/**
 * AJ200 / AJ200P AI-family codecs, including MASTER firmware 3.3.13.
 *
 * This is the 0x363c / 0xffa0 protocol, unrelated to NJ07/NJ08 or GearHub.
 * All offsets below are relative to payloads, excluding command/length/status.
 * See docs/ajazz-aj200p.md for evidence and verification boundaries.
 */
export declare const AJ200P_VENDOR_ID = 13884;
export declare const AJ200P_USAGE_PAGE = 65440;
export declare const AJ200P_USAGE = 2;
export declare const AJ200P_OUTPUT_REPORT_ID = 11;
export declare const AJ200P_REPORT_BYTES = 127;
export { AJ200P_PRODUCTS, aj200pSettingsLength, type Aj200pProduct } from "./aj200p-products.js";
export declare const AJ200P_RATES: readonly [125, 250, 500, 1000, 2000, 4000, 8000];
export declare const AJ200P_SLEEP_SECONDS: readonly [10, 30, 60, 120, 180, 300, 900, 1800];
export declare const AJ200P_BUTTON_NAMES: readonly ["Left", "Middle", "Right", "Backward", "Forward", "Bottom", "Scroll up", "Scroll down", "Tilt left", "Tilt right"];
/** Wire slot 6 is the vendor's hidden `key7`, not an additional physical AI key. */
export declare const AJ200P_BUTTON_SLOTS: readonly [0, 1, 2, 3, 4, 5, 7, 8, 9, 10];
export declare const AJ200P_COMMAND: {
    readonly info: 19;
    readonly keys: 21;
    readonly setKeys: 22;
    readonly settings: 23;
    readonly setSettings: 24;
    readonly dpi: 25;
    readonly setDpi: 26;
    readonly profile: 33;
};
export type Aj200pCommand = (typeof AJ200P_COMMAND)[keyof typeof AJ200P_COMMAND];
export type Aj200pBinding = readonly [number, number, number];
export interface Aj200pAction {
    label: string;
    binding: Aj200pBinding;
}
export declare function aj200pInteger(value: number, min: number, max: number, name: string): number;
export declare function aj200pEncode(command: Aj200pCommand, payload?: ArrayLike<number>): Uint8Array;
/** Returns null for unrelated reports; malformed matching replies are errors. */
export declare function aj200pDecodeReply(reportId: number, body: Uint8Array, command: Aj200pCommand): Uint8Array | null;
export declare function aj200pDecodeRate(code: number): number | null;
export declare function aj200pEncodeRate(hz: number): number;
export declare function aj200pColor(data: ArrayLike<number>, offset: number): string;
export declare function aj200pColorBytes(color: string): Uint8Array;
export declare function aj200pVersion(lo: number, hi: number): string;
export declare function aj200pDecodeInfo(data: Uint8Array): {
    profile: number;
    wireless: boolean;
    receiverVersion: string;
    mouseVersion: string;
    battery: number | null;
    charging: boolean;
};
export interface Aj200pSettings {
    raw: Uint8Array;
    wirelessRate: number | null;
    wiredRate: number | null;
    count: number;
    active: number;
    lod: number;
    debounce: number;
    motionSync: boolean;
    angleSnapping: boolean;
    ripple: number;
    performanceMode: boolean | null;
    sleepSeconds: number;
    deepSleepSeconds: number;
    color: string;
    effect: number;
    brightness: number;
    speed: number;
}
export declare function aj200pDecodeSettings(data: Uint8Array): Aj200pSettings;
export interface Aj200pDpiStage {
    x: number;
    y: number;
    color: string;
}
export declare function aj200pDecodeDpi(data: Uint8Array): Aj200pDpiStage[];
/** Patch only the requested axes/colour; even inactive slots stay intact. */
export declare function aj200pPatchDpi(data: Uint8Array, stage: number, patch: Partial<Aj200pDpiStage>): Uint8Array;
export declare function aj200pDecodeKeys(data: Uint8Array): Aj200pBinding[];
export declare const AJ200P_ACTIONS: readonly Aj200pAction[];
export declare function aj200pFindAction(label: string): Aj200pBinding | null;
export declare function aj200pBindingLabel(binding: Aj200pBinding): string;
//# sourceMappingURL=aj200p.d.ts.map