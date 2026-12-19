import type { RedragonModel } from "./holtek.js";
export declare const REDRAGON_M901_PRODUCT_ID = 64606;
/** This firmware's byte-3 constant in a GET_FEATURE answer (see holtek.ts). */
export declare const REDRAGON_M901_REPLY_ADDRESS_BASE = 96;
/** Same 0xCFF table, but the range error names this mouse instead of the M724. */
export declare function redragonM901EncodeDpi(dpi: number): import("./holtek.js").RedragonDpiCode & {
    dpi: number;
};
export declare const REDRAGON_M901_MODEL: RedragonModel;
//# sourceMappingURL=m901.d.ts.map