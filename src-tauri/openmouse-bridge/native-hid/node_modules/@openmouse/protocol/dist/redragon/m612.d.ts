import { redragonSlotAddress, type RedragonDpiCode, type RedragonModel } from "./holtek.js";
export declare const REDRAGON_M612_PRODUCT_ID = 64609;
export declare const REDRAGON_M612_ACTIVE_PROFILE_ADDRESS = 44;
/** Polling codes of profiles 1-3, as RDCfg writes them in one block. */
export declare const REDRAGON_M612_POLL_ADDRESS = 50;
export declare const REDRAGON_M612_POLL_LENGTH = 6;
export declare const REDRAGON_M612_PROFILE_BASES: readonly [66, 258, 434, 610, 786];
export declare const REDRAGON_M612_STAGE_COUNT = 5;
export declare const REDRAGON_M612_SLOT_LENGTH = 5;
export declare const REDRAGON_M612_PROFILE_COUNT = 5;
export declare const REDRAGON_M612_PROFILE_SELECT_CODE = 1;
export declare const REDRAGON_M612_BUTTON_BASES: readonly [130, 322, 498, 674, 850];
export declare const REDRAGON_M612_BUTTON_LENGTH = 4;
export declare const REDRAGON_M612_KEY_ACTION = 143;
/**
 * DPI labels RDCfg shows for each position of its DPI slider, read from the
 * running vendor app and cross-checked by matching its bitmap-font glyphs.
 * Position `p` 0-92 writes `value = 14 + p, range 0`; 93-145 write
 * `value = p - 39, range 1` (range 1 doubles the step). The rule was
 * confirmed by Apply captures at positions 0-6, 93, 94, 120, 144, and 145,
 * and by the factory push (13, 39, 65, 92). The labels are the vendor's
 * rounded values, so they are the DPI OpenMouse shows for the same bytes.
 */
export declare const REDRAGON_M612_DPI_LABELS: readonly number[];
/** Wire code for one RDCfg slider position. */
export declare function redragonM612DpiCodeAt(position: number): RedragonDpiCode;
/**
 * Snaps a requested DPI to the nearest RDCfg slider label (ties go to the
 * lower one) and returns that label with its wire code.
 */
export declare function redragonM612EncodeDpi(dpi: number): RedragonDpiCode & {
    dpi: number;
};
/**
 * DPI for a wire code. Codes RDCfg can write map to its label; anything else
 * (another tool's write) falls back to the linear sensor scale the labels
 * approximate, 4000 DPI per 106 counts, rounded to 10.
 */
export declare function redragonM612DecodeDpi(value: number, range: number): number;
/** Address of one M612 DPI stage slot. */
export declare const redragonM612SlotAddress: typeof redragonSlotAddress;
/** Lighting effect selector: one bit per effect, `[bit, 00]`. Global, not per profile. */
export declare const REDRAGON_M612_LIGHTING_EFFECT_ADDRESS = 1094;
export type RedragonM612Effect = "wave" | "spectrumBreathing" | "breathing" | "flash" | "static" | "off";
export interface RedragonM612EffectInfo {
    effect: RedragonM612Effect;
    /** Value at `0x446`. */
    bit: number;
    /** 8-byte parameter block `[flag, R, G, B, kind, speed, ?, brightness]`, or null for off. */
    block: number | null;
    color: boolean;
    speed: boolean;
}
/** RDCfg effects, from Apply captures of each one. */
export declare const REDRAGON_M612_EFFECTS: readonly RedragonM612EffectInfo[];
export declare const REDRAGON_M612_LIGHTING_BLOCK_LENGTH = 8;
/** Speed byte: 8 is RDCfg's slowest slider position, 1 its fastest. */
export declare const REDRAGON_M612_LIGHTING_SPEEDS = 8;
/** Brightness byte: RDCfg's slider has three positions, 1-3. */
export declare const REDRAGON_M612_LIGHTING_BRIGHTNESS_LEVELS = 3;
export declare function redragonM612EffectForBit(bit: number): RedragonM612EffectInfo | undefined;
/**
 * Button slots per profile, in RDCfg's numbering: 1 left, 2 right,
 * 3 middle, 4 rapid fire, 5-6 side, 7-8 DPI, 9 LED, then wheel up/down.
 * Four bytes each; there is no slot at `base + 0x24`.
 */
export declare const REDRAGON_M612_BUTTON_OFFSETS: readonly [0, 4, 8, 12, 16, 20, 24, 28, 32, 40, 44];
/** Address of one button slot in RDCfg's M612 numbering (slot 0-10). */
export declare function redragonM612ButtonAddress(profile: number, slot: number): number;
/**
 * Single-byte actions captured from RDCfg (the value is padded to four bytes
 * with zeros). "Rapid fire" is button 4's factory value; its speed and count
 * bytes are kept exactly as shipped.
 */
export declare const REDRAGON_M612_BUTTON_ACTIONS: ReadonlyArray<readonly [string, readonly number[]]>;
/** Every action name `redragonM612EncodeButtonAction` accepts, in display order. */
export declare const REDRAGON_M612_BUTTON_OPTIONS: readonly string[];
/** Four-byte slot value for an action name from `REDRAGON_M612_BUTTON_OPTIONS`. */
export declare const redragonM612EncodeButtonAction: (action: string) => number[];
export declare const redragonM612DecodeButtonAction: (value: ArrayLike<number>) => string;
export declare const REDRAGON_M612_MODEL: RedragonModel;
//# sourceMappingURL=m612.d.ts.map