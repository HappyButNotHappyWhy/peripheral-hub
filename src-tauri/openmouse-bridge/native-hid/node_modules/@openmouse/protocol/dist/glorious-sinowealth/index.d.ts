/**
 * Pure encoding rules for the original wired Glorious Model O / O- and Model D /
 * D- (SinoWealth firmware, USB `258a:0036` and `258a:0033`) and the Model O
 * Eternal (`3794:a000`).
 *
 * These are not the "classic" Glorious wireless line in ../glorious-classic/
 * (a 64-byte unnumbered report) and not the Pixart Model O 2 family in
 * ../glorious/. They are the generic SinoWealth mouse protocol that
 * libratbag's `driver-sinowealth.c` (MIT) and OpenRGB's SinowealthController
 * implement, and that the vendor's "Glorious Model O Software" speaks: a short
 * command on feature report 5 selects what feature report 4 (or 6 on "long"
 * firmware) answers, and settings travel as one block that is read, modified
 * and written back whole. Offsets below are buffer indexes with the report id
 * at [0], as in both sources.
 *
 * Nothing here has been exercised on hardware by this project yet. Both
 * sources document the 0036/0033 PIDs and the offsets; unknown bytes are
 * preserved, never written with guessed values.
 */
export declare const GLORIOUS_SINOWEALTH_COMMAND_REPORT_ID = 5;
/** 6-byte command frame, report id first. */
export declare const GLORIOUS_SINOWEALTH_COMMAND_LENGTH = 6;
export declare const GLORIOUS_SINOWEALTH_CONFIG_REPORT_ID = 4;
/** Some firmwares answer the config block on report 6 instead (libratbag's "long" devices). */
export declare const GLORIOUS_SINOWEALTH_CONFIG_LONG_REPORT_ID = 6;
/** Size of the largest feature report the vendor interface declares. */
export declare const GLORIOUS_SINOWEALTH_REPORT_LENGTH = 520;
/** Config block sizes seen across SinoWealth firmwares (report id included). */
export declare const GLORIOUS_SINOWEALTH_CONFIG_SIZE_MIN = 123;
export declare const GLORIOUS_SINOWEALTH_CONFIG_SIZE_MAX = 167;
export declare const GLORIOUS_SINOWEALTH_CMD_FIRMWARE = 1;
export declare const GLORIOUS_SINOWEALTH_CMD_GET_CONFIG = 17;
/** Same block for the second and third profile (libratbag `GET_CONFIG2` / `GET_CONFIG3`). */
export declare const GLORIOUS_SINOWEALTH_CMD_GET_CONFIG2 = 33;
export declare const GLORIOUS_SINOWEALTH_CMD_GET_CONFIG3 = 49;
export declare const GLORIOUS_SINOWEALTH_CMD_DEBOUNCE = 26;
export declare const GLORIOUS_SINOWEALTH_VENDOR_ID = 9610;
export declare const GLORIOUS_SINOWEALTH_ETERNAL_VENDOR_ID = 14228;
/** Vendor collection carrying reports 4 and 5. */
export declare const GLORIOUS_SINOWEALTH_USAGE_PAGE = 65280;
export interface GloriousSinowealthProduct {
    vendorId: number;
    productId: number;
    name: string;
    /** True only after this exact PID was exercised on hardware. */
    verified: boolean;
}
/**
 * libratbag `data/devices/glorious-model-{o,d,o-eternal}.device` and OpenRGB's
 * `SinowealthControllerDetect.cpp` agree on 0036 and 0033. An older Model O
 * firmware (V102) shares the generic SinoWealth id 0x0027 with other brands'
 * mice and is deliberately not claimed: telling them apart needs the firmware
 * string, which a browser cannot always read.
 */
export declare const GLORIOUS_SINOWEALTH_PRODUCTS: readonly GloriousSinowealthProduct[];
export declare function gloriousSinowealthProduct(vendorId: number, productId: number): GloriousSinowealthProduct | undefined;
export declare const GLORIOUS_SINOWEALTH_SLOT_COUNT = 8;
export declare const GLORIOUS_SINOWEALTH_DPI_STEP = 100;
/** The vendor software goes no lower than 400 DPI, though the sensor accepts 100. */
export declare const GLORIOUS_SINOWEALTH_DPI_MIN = 400;
export declare const GLORIOUS_SINOWEALTH_POLLING_CODES: Readonly<Record<number, number>>;
export declare const GLORIOUS_SINOWEALTH_POLLING_RATES: readonly [125, 250, 500, 1000];
/** Debounce is stored as ms / 2; the vendor software allows 4-16 ms. */
export declare const GLORIOUS_SINOWEALTH_DEBOUNCE_MS: readonly [4, 6, 8, 10, 12, 14, 16];
export declare const GLORIOUS_SINOWEALTH_EFFECT_OFF = 0;
export declare const GLORIOUS_SINOWEALTH_EFFECT_GLORIOUS = 1;
export declare const GLORIOUS_SINOWEALTH_EFFECT_STATIC = 2;
export declare const GLORIOUS_SINOWEALTH_EFFECT_BREATHING = 5;
export declare const GLORIOUS_SINOWEALTH_EFFECT_WAVE = 9;
export declare const GLORIOUS_SINOWEALTH_EFFECT_BREATHING_SINGLE = 10;
/** The value mice with no LEDs report; never overwritten. */
export declare const GLORIOUS_SINOWEALTH_EFFECT_NONE = 255;
export type GloriousSinowealthEffect = typeof GLORIOUS_SINOWEALTH_EFFECT_OFF | typeof GLORIOUS_SINOWEALTH_EFFECT_GLORIOUS | typeof GLORIOUS_SINOWEALTH_EFFECT_STATIC | typeof GLORIOUS_SINOWEALTH_EFFECT_BREATHING | typeof GLORIOUS_SINOWEALTH_EFFECT_WAVE | typeof GLORIOUS_SINOWEALTH_EFFECT_BREATHING_SINGLE;
/** Brightness nibble 1-4 (libratbag), shown as 25-100 %. */
export declare const GLORIOUS_SINOWEALTH_MAX_BRIGHTNESS = 4;
/** Speed nibble 1-3: slow, normal, fast. */
export declare const GLORIOUS_SINOWEALTH_MAX_SPEED = 3;
export interface GloriousSinowealthRgb {
    r: number;
    g: number;
    b: number;
}
export interface GloriousSinowealthStage {
    /** Index into the block's 8 slots. */
    slot: number;
    /** Null when the sensor byte is unknown, so the stored value cannot be turned into DPI. */
    dpi: number | null;
}
export interface GloriousSinowealthEffectParams {
    brightness: number;
    speed: number;
}
export interface GloriousSinowealthConfig {
    sensor: number;
    sensorName: string | null;
    maxDpi: number | null;
    pollingHz: number | null;
    xyIndependent: boolean;
    /** Enabled stages in slot order; the active stage indexes this list. */
    stages: GloriousSinowealthStage[];
    /** 0-based index into `stages`. */
    activeStage: number;
    effect: number;
    /** Single-colour effects' colour, when the block is long enough to hold it. */
    staticColor: GloriousSinowealthRgb | null;
    breathingSingleColor: GloriousSinowealthRgb | null;
    glorious: GloriousSinowealthEffectParams;
    static: GloriousSinowealthEffectParams;
    breathing: GloriousSinowealthEffectParams;
    wave: GloriousSinowealthEffectParams | null;
    breathingSingle: GloriousSinowealthEffectParams | null;
}
/** A 6-byte command frame, report id first: `[05 cmd 00 00 00 00]`. */
export declare function gloriousSinowealthEncodeCommand(command: number, argument?: number): Uint8Array;
/** Throws unless `reply` is report 5 answering `command`. */
export declare function gloriousSinowealthCheckCommandReply(reply: Uint8Array, command: number): void;
/** `[05 1a n ..]` -> n * 2 ms. */
export declare function gloriousSinowealthDecodeDebounce(reply: Uint8Array): number;
export declare function gloriousSinowealthEncodeDebounce(milliseconds: number): Uint8Array;
/**
 * Throws unless `block` is a settings answer (report 4 or 6, answering
 * `command`, by default profile 1's 0x11) with at least the bytes every
 * firmware has.
 */
export declare function gloriousSinowealthCheckConfig(block: Uint8Array, command?: number): void;
/**
 * The true size of the settings block (report id included), which also goes
 * into the write header. A reply of the declared size is its own size; a
 * reply padded to the interface's largest report (520) is only trusted when
 * the descriptor declares the block's own length. Null when neither holds,
 * and writes are then refused.
 */
export declare function gloriousSinowealthConfigSize(received: number, declared: number | null): number | null;
/** DPI values the sensor in `block` accepts, or an empty list for an unknown sensor. */
export declare function gloriousSinowealthDpiOptions(block: Uint8Array): number[];
/** Decodes a checked settings block. */
export declare function gloriousSinowealthDecodeConfig(block: Uint8Array): GloriousSinowealthConfig;
/** Returns a copy of `block` with the polling code replaced (flag nibble kept). */
export declare function gloriousSinowealthWithPollingRate(block: Uint8Array, hz: number): Uint8Array;
/**
 * Returns a copy of `block` with the `stage`-th enabled stage set to `dpi`.
 * With independent X/Y stages both axes are written, so the stage is no
 * longer independent.
 */
export declare function gloriousSinowealthWithStageDpi(block: Uint8Array, stage: number, dpi: number): Uint8Array;
/** Returns a copy of `block` with the active stage (0-based among the enabled ones) replaced. */
export declare function gloriousSinowealthWithActiveStage(block: Uint8Array, stage: number): Uint8Array;
export interface GloriousSinowealthLightingChange {
    effect: GloriousSinowealthEffect;
    brightness?: number;
    speed?: number;
    /** Static and single-colour breathing only. */
    color?: GloriousSinowealthRgb;
}
/** Whether a block is long enough to hold an effect's parameters. */
export declare function gloriousSinowealthSupportsEffect(block: Uint8Array, effect: GloriousSinowealthEffect): boolean;
/**
 * Returns a copy of `block` with the effect selected and that effect's own
 * parameter bytes updated; other effects' bytes are left as stored. Refuses a
 * mouse whose effect byte says it has no LEDs.
 */
export declare function gloriousSinowealthWithLighting(block: Uint8Array, change: GloriousSinowealthLightingChange): Uint8Array;
/**
 * The settings write: the block as read, byte [3] set to its size minus 8
 * (libratbag `config_size - 8`, OpenRGB `0x7b` for a 131-byte block), padded
 * with zeros to `frameLength`. `size` comes from `gloriousSinowealthConfigSize`.
 */
export declare function gloriousSinowealthEncodeConfigWrite(block: Uint8Array, size: number, frameLength: number): Uint8Array;
//# sourceMappingURL=index.d.ts.map