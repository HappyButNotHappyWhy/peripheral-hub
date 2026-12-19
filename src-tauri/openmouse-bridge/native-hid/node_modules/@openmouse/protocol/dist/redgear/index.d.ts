/**
 * X13 Pro identity and raw status framing. Evidence: docs/redgear-x13-pro-testing.md.
 * DPI/rate mappings come from intercepted original vendor calls (writes blocked).
 * Hardware acceptance remains separate from encoding evidence.
 */
export declare const REDGEAR_X13_VENDOR_ID = 7040;
export declare const REDGEAR_X13_PRODUCT_ID = 46098;
export declare const REDGEAR_X13_USAGE_PAGE = 65280;
export declare const REDGEAR_X13_USAGE = 1;
export declare const REDGEAR_X13_STATUS_REPORT_ID = 3;
export declare const REDGEAR_X13_STATUS_BYTES = 40;
export declare const REDGEAR_X13_SUPPORT: {
    readonly name: "Redgear X13 Pro";
    readonly verified: false;
    readonly nativeStatusReadTested: true;
    readonly bridgeStatusReadTested: true;
    readonly dpiWriteReadBackTested: true;
    readonly pollingWriteReadBackTested: true;
    readonly staticColorChannelsTested: true;
    readonly standardButtonWriteReadBackTested: true;
    readonly settingsReady: true;
};
/** Accept a complete native Windows feature buffer, including its report ID. */
export declare function redgearDecodeRawStatus(report: Uint8Array): {
    payload: Uint8Array;
};
/** WebHID/Bridge return feature data without the separately requested report ID. */
export declare function redgearDecodeStatusPayload(payload: Uint8Array): {
    payload: Uint8Array;
};
export declare const REDGEAR_X13_DPI: readonly [400, 800, 1200, 2400, 3200, 4000, 4800];
export declare const REDGEAR_X13_RATES: readonly [125, 250, 500, 1000];
export declare function redgearDecodeSettings(payload: Uint8Array): {
    dpi: number;
    pollingRateHz: number;
};
/** Mutate exactly one proven byte in a fresh status payload. Never use cached vendor defaults. */
export declare function redgearEncodeDpi(payload: Uint8Array, dpi: number): Uint8Array;
export declare function redgearEncodePollingRate(payload: Uint8Array, rate: number): Uint8Array;
/** Original vendor UI encoding. Kept distinct from the corrected physical channel order. */
export declare function redgearEncodeVendorStaticColor(payload: Uint8Array, color: string): Uint8Array;
/** Tested hardware order is R,B,G; the vendor UI mistakenly sends R,G,B. */
export declare function redgearEncodeStaticColor(payload: Uint8Array, color: string): Uint8Array;
export declare function redgearDecodeStaticColor(payload: Uint8Array): {
    mode: "Static" | null;
    color: string;
};
export { redgearDecodeButtons, redgearEncodeButton, X13_BUTTON_NAMES, X13_BUTTON_ACTIONS, } from "./buttons.ts";
//# sourceMappingURL=index.d.ts.map