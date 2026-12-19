import { type RedragonDpiCode, type RedragonModel } from "./holtek.js";
export declare const REDRAGON_M724_PRODUCT_ID = 64634;
/**
 * RDCfg's slider labels for model 0xCFF (`FUN_004237a0`, positions 1-92):
 * 200-6200 in steps of 100, then 6400-12400 in steps of 200.
 */
export declare const REDRAGON_M724_DPI_LABELS: readonly number[];
/** Snaps to the nearest RDCfg label and returns it with its wire code. */
export declare function redragonM724EncodeDpi(dpi: number): RedragonDpiCode & {
    dpi: number;
};
/** DPI for a wire code; codes RDCfg never writes fall back to the sensor's 400/9 DPI per count. */
export declare function redragonM724DecodeDpi(value: number, range: number): number;
/**
 * Lighting is per profile: an 8-byte block at `0x448 + 8p`,
 * `[flag, R, G, B, mode, speed, kind, brightness]` (RDCfg's `Light=0` path
 * writes bytes 1-7; the flag byte is kept as read).
 */
export declare const REDRAGON_M724_LIGHTING_BASE = 1096;
export declare const REDRAGON_M724_LIGHTING_BLOCK_LENGTH = 8;
export interface RedragonM724EffectInfo {
    /** OpenMouse name for RDCfg's effect. */
    name: "Static" | "Breathing single" | "Breathing random" | "Spectrum" | "Wave" | "Single Flash" | "Off";
    mode: number;
    kind: number;
    color: boolean;
    speed: boolean;
}
/**
 * RDCfg's effects for `Light=0` (`FUN_004495e0`): FULL LIGHTED, BREATHING,
 * 7 COLOR BREATHING, RAINBOW, WAVE, FLASH, and OFF.
 */
export declare const REDRAGON_M724_EFFECTS: readonly RedragonM724EffectInfo[];
/** Address of profile p's 8-byte lighting block. */
export declare function redragonM724LightingAddress(profile: number): number;
/** The effect a block shows: breathing is told apart by its kind byte. */
export declare function redragonM724EffectForBlock(block: ArrayLike<number>): RedragonM724EffectInfo | undefined;
/** Lift-off `[level, 00]`: 0 low (factory), 1 medium, 2 high. RDCfg hides it for the M724, the mouse honours it. */
export declare const REDRAGON_M724_LIFT_OFF_ADDRESS = 42;
/**
 * The M612's actions with the M724's lighting cycle (`9b 04` under
 * `Light=0`, captured from an RDCfg Apply) and RDCfg's media keys
 * (`8e 01 usage`, consumer page).
 */
export declare const REDRAGON_M724_BUTTON_ACTIONS: ReadonlyArray<readonly [string, readonly number[]]>;
export declare const REDRAGON_M724_MODEL: RedragonModel;
//# sourceMappingURL=m724.d.ts.map