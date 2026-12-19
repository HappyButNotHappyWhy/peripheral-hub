/** Protocol capabilities from the AJAZZ 2.2.5 device catalogue, not product-name guesses. */
export interface Aj200pProduct {
    name: string;
    sensor: "PAW3311" | "PAW3395" | "PAW3950" | "PAW3955";
    wired: boolean;
    verified: boolean;
    minDpi: number;
    maxDpi: number;
    stepDpi: number;
    flywheel: boolean;
    bleSetting: boolean;
    lodCodes: readonly number[];
    wirelessRates: readonly number[];
    wiredRates: readonly number[];
    /** Only MASTER 3.3.13's key-action dispatcher has been examined. */
    hiddenActionsAnalyzed: boolean;
}
export declare const AJ200P_PRODUCTS: ReadonlyMap<number, Aj200pProduct>;
export declare function aj200pSettingsLength(product: Aj200pProduct): number;
//# sourceMappingURL=aj200p-products.d.ts.map