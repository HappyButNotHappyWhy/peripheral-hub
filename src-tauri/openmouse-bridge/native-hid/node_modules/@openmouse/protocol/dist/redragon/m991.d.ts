export interface RedragonM991Product {
    name: string;
    productId: number;
    connection: "Wired" | "Wireless";
    sensor: "PAW3370";
    maxDpi: number;
    maxPollingRate: number;
    dpiSteps: number;
    buttons: number;
    /** True only after the exact PID and path were exercised on hardware. */
    verified: boolean;
}
export declare const REDRAGON_M991_VENDOR_ID = 9639;
export declare const REDRAGON_M991_WIRELESS_PRODUCT_ID = 64007;
export declare const REDRAGON_M991_WIRED_PRODUCT_ID = 64008;
export declare const REDRAGON_M991_DPI_MIN = 100;
export declare const REDRAGON_M991_DPI_MAX = 19000;
export declare const REDRAGON_M991_DPI_STEP = 50;
export declare const REDRAGON_M991_PRODUCTS: ReadonlyMap<number, RedragonM991Product>;
export declare const REDRAGON_M991_PRODUCT_IDS: readonly number[];
/** Every DPI the PAW3370 stage code can hold from 100 up: 100..10,000 by 50, then 10,100..19,000 by 100. */
export declare const REDRAGON_M991_DPI_OPTIONS: readonly number[];
/** Snap a DPI to the nearest value the PAW3370 stage code can hold. */
export declare function redragonM991NearestDpi(dpi: number): number;
/** Encode a DPI into the 4-byte stage record `[xCode, yCode, hiByte, checksum]`. */
export declare function redragonM991EncodeDpiStage(dpi: number): Uint8Array;
/** Decode a 4-byte PAW3370 stage record; X is the stage value, as on the M719RGB-PRO. */
export declare function redragonM991DecodeDpiStage(bytes: ArrayLike<number>): number;
/**
 * Physical buttons and their 4-byte slots in the matrix at `0x0060`, from the
 * `Cfg.ini` `K<n>_1` last field (slot + 1) and the manual's button list.
 * Slot 6 (`0x0078`) is the bottom user-mode button, left unmapped as on the
 * M719RGB-PRO.
 */
export declare const REDRAGON_M991_BUTTONS: readonly [{
    readonly label: "Left (1)";
    readonly slot: 0;
    readonly offset: 96;
}, {
    readonly label: "Right (2)";
    readonly slot: 1;
    readonly offset: 100;
}, {
    readonly label: "Wheel click (3)";
    readonly slot: 2;
    readonly offset: 104;
}, {
    readonly label: "Forward (4)";
    readonly slot: 4;
    readonly offset: 112;
}, {
    readonly label: "Back (5)";
    readonly slot: 3;
    readonly offset: 108;
}, {
    readonly label: "Fire (6)";
    readonly slot: 8;
    readonly offset: 128;
}, {
    readonly label: "DPI up (7)";
    readonly slot: 10;
    readonly offset: 136;
}, {
    readonly label: "DPI down (8)";
    readonly slot: 11;
    readonly offset: 140;
}, {
    readonly label: "Polling rate (9)";
    readonly slot: 9;
    readonly offset: 132;
}];
//# sourceMappingURL=m991.d.ts.map