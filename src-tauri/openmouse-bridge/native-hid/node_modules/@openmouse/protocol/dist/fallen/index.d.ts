/**
 * Fallen Pantera Pro lighting codec.
 *
 * The Pantera Pro is a Compx/Areson JM03 mouse (25a7:fa7b cable, 25a7:fa7c
 * receiver; CID 0x2A, MID 0x02) whose settings are driven by
 * PulsarAresonHidClient. Its main RGB zone is the 7-byte EEPROM record at
 * 0x00a0, in the same layout as the Redragon M719RGB-PRO:
 * `[effect, r, g, b, speed, brightness, checksum]`, where the record sums to
 * 0x55.
 *
 * Every value below was read back from the mouse while Fallen's Windows
 * software (MouseFallenPanteraWireless.exe, run under Proton) set it: each of
 * its seven effects, colours, and the 1-10 speed and brightness sliders. The
 * software's Cfg.ini agrees on the defaults (`LedOpt1..7`: Steady has no speed
 * slider and defaults to brightness 6; Streaming defaults to speed 8 and
 * brightness 10; OFF has neither).
 */
export declare const FALLEN_RGB_ADDRESS = 160;
export declare const FALLEN_RGB_RECORD_LENGTH = 7;
/** Effect codes as Fallen's software writes them (its names in comments). */
export declare const FALLEN_RGB_EFFECT: {
    readonly streaming: 0;
    readonly breathing: 1;
    readonly steady: 2;
    readonly neon: 3;
    readonly off: 4;
    readonly singleColorFlow: 5;
    readonly colorfulBreathing: 7;
};
export type FallenRgbEffect = (typeof FALLEN_RGB_EFFECT)[keyof typeof FALLEN_RGB_EFFECT];
/** Speed byte for slider levels 1..10 (every effect except Streaming). Same as the M719's table. */
export declare const FALLEN_RGB_SPEED_LUT: readonly number[];
/** Brightness byte for slider levels 1..10 (every effect except Streaming). The M719's table with level 1 at 45. */
export declare const FALLEN_RGB_BRIGHTNESS_LUT: readonly number[];
/** Streaming uses its own scales: speed counts down 10..1, brightness climbs 72..252 in steps of 20. */
export declare const FALLEN_RGB_STREAMING_SPEED_LUT: readonly number[];
export declare const FALLEN_RGB_STREAMING_BRIGHTNESS_LUT: readonly number[];
export interface FallenRgbColor {
    r: number;
    g: number;
    b: number;
}
export interface FallenRgbConfig {
    effect: FallenRgbEffect;
    color: FallenRgbColor;
    /** Slider level 1..10. */
    speed: number;
    /** Slider level 1..10. */
    brightness: number;
}
export interface FallenRgbRecord extends FallenRgbConfig {
    /** Raw speed and brightness bytes, for values no slider level produces. */
    rawSpeed: number;
    rawBrightness: number;
    checksumValid: boolean;
}
/** Byte that makes `bytes` followed by it sum to 0x55. */
export declare function fallenDataChecksum(bytes: ArrayLike<number>): number;
export declare function isFallenRgbEffect(value: number): value is FallenRgbEffect;
/** Encode the 7-byte record at 0x00a0. Steady writes speed byte 0xff, as Fallen's software does. */
export declare function fallenEncodeRgb(config: FallenRgbConfig): Uint8Array;
/** Decode the record at 0x00a0. Unknown effect codes are reported as-is by `effect`'s raw value. */
export declare function fallenDecodeRgb(bytes: ArrayLike<number>): FallenRgbRecord;
//# sourceMappingURL=index.d.ts.map