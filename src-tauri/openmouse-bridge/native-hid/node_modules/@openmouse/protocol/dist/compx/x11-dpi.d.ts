export declare const X11_DPI_REPORT_ID = 4;
export declare const X11_DPI_STAGE_COUNT = 6;
export declare const X11_DPI_MIN = 50;
export declare const X11_DPI_MAX = 22000;
export declare const X11_DPI_STEP = 50;
export declare const X11_DPI_DEFAULT_ACTIVE = 2;
/** X11 factory stage table (DpiBuilder.DEFAULT_OPTIONS upstream). */
export declare const X11_DPI_DEFAULT_STAGES: readonly number[];
/**
 * DPI value -> hardware byte. Values above 10,000 intentionally repeat
 * (10100->0x76, 20100->0xeb, ...) because the high nibble selects the
 * sensor's register page.
 */
export declare const X11_DPI_STEP_MAP: Readonly<Record<number, number>>;
/** Every encodable DPI value, ascending (50-step to 10,000, 100-step above). */
export declare const X11_DPI_VALUES: readonly number[];
/** Nearest supported DPI at or above `dpi`, clamped to the sensor's range. */
export declare function nearestX11Dpi(dpi: number): number;
/** Hardware byte for the nearest supported value. Throws only if unclamped. */
export declare function encodeX11DpiByte(dpi: number): number;
export interface X11DpiConfig {
    /** Six numeric stage values, in stage order. */
    stages: readonly number[];
    /** 1-based active stage. */
    activeStage: number;
    angleSnap: boolean;
    rippleControl: boolean;
    /** Wired units take only the first 52 bytes. */
    wired?: boolean;
    /** Stage-enabled bits (bit i = stage i + 1). All six when omitted. */
    enabledMask?: number;
    /**
     * The report as read back from the mouse (leading id included). Bytes the
     * fields above do not describe (stage colours, the two unused stage slots)
     * are kept from it instead of reset to factory values, and a stage whose
     * value is 0 keeps its stored bytes.
     */
    base?: Uint8Array;
}
/** A decoded read-back, with the full report kept for the next write. */
export interface X11DpiReadBack extends X11DpiConfig {
    enabledMask: number;
    base: Uint8Array;
}
/**
 * Build the full report buffer including its leading report id byte. Callers
 * hand this to `sendFeatureReport(X11_DPI_REPORT_ID, buffer.subarray(1))`.
 */
export declare function buildX11DpiReport(config: X11DpiConfig): Uint8Array<ArrayBuffer>;
/**
 * Decode a report read back from the device. Accepts either the raw feature
 * report (leading report id 0x04, as hidapi sees it) or the report-id-stripped
 * form some adapters return (`receiveFeatureReport` strips it), normalising to
 * the full layout. Returns null when the signature or checksum do not match.
 */
export declare function decodeX11DpiReport(data: Uint8Array): X11DpiReadBack | null;
//# sourceMappingURL=x11-dpi.d.ts.map