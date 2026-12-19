export declare const RYUNIX_VENDOR_ID = 1267;
export declare const RYUNIX_WIRED_PRODUCT_ID = 622;
export declare const RYUNIX_WIRELESS_PRODUCT_ID = 623;
export declare const RYUNIX_PRODUCT_IDS: ReadonlySet<number>;
export declare const RYUNIX_USAGE_PAGE = 10;
export declare const RYUNIX_USAGE = 199;
export declare const RYUNIX_TELEMETRY_REPORT_ID = 4;
export declare const RYUNIX_CONFIG_REPORT_ID = 5;
export type RyunixLedMode = "Off" | "Spectrum" | "Breathing single" | "Static" | "Wave" | "Reactive" | "Cycling";
export interface KyuProMx1Telemetry {
    active: boolean;
    dpiStage: number;
    pollingRateHz: number;
    batteryPercent: number;
    charging: boolean;
    /**
     * Offset 4 raw: 0 discharging, 1 charging. 2 was captured from a wired XS
     * Flow 2 Speed at 100% and is read as full; other values are kept as sent.
     */
    batteryStatusCode: number;
    ledMode: RyunixLedMode | null;
    ledModeCode: number;
    /** Offset 7: the mouse's top polling-rate class (see `ryunixSupportedPollingRates`). */
    maxPollingCode: number | null;
    /** Offset 8: the sensor type (see `RYUNIX_SENSORS`). */
    sensorType: number | null;
}
/** Decode the telemetry body delivered by input report 0x04 (six bytes minimum, nine with sensor type). */
export declare function decodeKyuProMx1Telemetry(data: Uint8Array, reportId: number): KyuProMx1Telemetry | null;
//# sourceMappingURL=kyu-pro-mx1.d.ts.map