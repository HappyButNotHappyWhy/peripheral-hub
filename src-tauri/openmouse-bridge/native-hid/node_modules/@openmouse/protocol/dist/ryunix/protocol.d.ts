/**
 * Configuration protocol of the 0x04F3:0x026E/0x026F OEM mouse firmware, as
 * used by Amkette's XS Flow series and the Ryunix Kyu Pro MX1. Reverse-engineered
 * from Amkette's public WebHID configurator
 * (https://support.amkette.com/webapp/xs_flow_2_speed/); nothing here has been
 * seen in a vendor binary.
 *
 * Transport: the mouse's control collection (usage page 0x0A) carries
 *   - input report 0x04: telemetry (see `kyu-pro-mx1.ts`);
 *   - feature report 0x05: status read, which makes the mouse emit report 0x04;
 *   - feature report 0x06: 31-byte command write; reading it back returns the
 *     acknowledgement, whose byte 1 is 1 when the command was accepted.
 *
 * Command frame (31 bytes): `[command, sequence, sub, checksum, ...payload]`.
 * The checksum is `(6 + sum of the other 30 bytes) & 0xFF` and sits at offset
 * 3. The vendor pads payloads with 0xFF, except polling rate and reset (0x00).
 * The mouse never reports DPI values, lift-off distance, sleep time or button
 * maps back, so those are write-only; only the active DPI stage, polling rate,
 * battery and lighting mode arrive in telemetry.
 *
 * Only the Amkette XS driver (`src/drivers/amkette/xs-hid.ts`) sends these
 * commands, and they have only been checked on an Amkette mouse. The Ryunix Kyu
 * Pro MX1 driver reads telemetry only; do not wire these writes into it before
 * they have been checked on that mouse.
 */
export declare const RYUNIX_COMMAND_REPORT_ID = 6;
export declare const RYUNIX_COMMAND_FRAME_LENGTH = 31;
export declare const RYUNIX_COMMAND: {
    readonly buttons: 1;
    readonly dpi: 2;
    readonly dpiColors: 3;
    readonly pollingRate: 4;
    readonly liftOffDistance: 5;
    readonly lighting: 6;
    readonly power: 7;
    readonly sensorOptions: 8;
    readonly macroWrite: 16;
    readonly macroErase: 17;
    readonly reset: 15;
};
export declare const RYUNIX_DPI_SLOTS = 8;
export declare const RYUNIX_DPI_MAX_STAGES = 7;
export declare const RYUNIX_DPI_MIN = 200;
export declare const RYUNIX_DPI_STEP = 100;
/** Sequence counter the vendor app increments per command, wrapping at 256. */
export declare function ryunixNextSequence(current: number): number;
/**
 * Build one command frame. `payload` is placed after the checksum and padded
 * with `pad` to the fixed frame length.
 */
export declare function ryunixFrame(command: number, sequence: number, sub: number, payload: readonly number[], pad?: number): Uint8Array;
/** True when the acknowledgement read from report 0x06 reports success. */
export declare function ryunixAckOk(ack: Uint8Array): boolean;
/** Polling-rate codes the mouse accepts and reports. */
export declare const RYUNIX_POLLING_CODES: ReadonlyArray<readonly [code: number, hz: number]>;
export declare function ryunixPollingHz(code: number): number | null;
/**
 * Rates a mouse offers, from the "maximum report rate" byte of its telemetry
 * (offset 7). 8/4/2/1 mean the mouse reaches 8000/4000/2000/1000 Hz; 0x31
 * limits it to 250 Hz.
 */
export declare function ryunixSupportedPollingRates(maxRateCode: number | null): number[];
export declare function ryunixSetPollingRateFrame(sequence: number, hz: number): Uint8Array;
/** Lift-off distance in millimetres; the vendor app offers 1 and 2. */
export declare const RYUNIX_LIFT_OFF_MM: readonly [1, 2];
export declare function ryunixSetLiftOffFrame(sequence: number, millimetres: number): Uint8Array;
export interface RyunixSensor {
    name: string;
    maxDpi: number;
    /** DPI resolution of the wire value: 50 or 100 counts per step. */
    step: number;
    /** The vendor app's default stage table for this sensor (eight slots). */
    defaultStages: readonly number[];
}
/** Sensor types the telemetry reports (offset 8), with the vendor's DPI limits. */
export declare const RYUNIX_SENSORS: ReadonlyMap<number, RyunixSensor>;
/** The vendor app assumes the 3220 until the mouse reports its sensor. */
export declare const RYUNIX_DEFAULT_SENSOR_TYPE = 32;
export declare function ryunixSensor(sensorType: number | null): RyunixSensor;
export interface RyunixDpiTable {
    /** DPI of each enabled stage, lowest slot first; 1 to 7 entries. */
    stages: readonly number[];
    /** Zero-based active stage. */
    activeStage: number;
}
/**
 * The vendor app's default table for a sensor, first `count` stages. Its UI
 * shows seven stages with 1600 DPI active on the XS Flow 2 Speed.
 */
export declare function ryunixDefaultDpiStages(sensor: RyunixSensor, count?: number): number[];
export declare function ryunixClampDpi(dpi: number, sensor: RyunixSensor): number;
/** DPI table frame for one axis; the vendor app writes X, then Y with the same values. */
export declare function ryunixSetDpiFrame(sequence: number, table: RyunixDpiTable, sensor: RyunixSensor, axis?: "x" | "y"): Uint8Array;
/** Stage indicator colours the vendor app shows by default (the eighth is unused). */
export declare const RYUNIX_DEFAULT_DPI_COLORS: readonly string[];
export declare function ryunixParseColor(color: string): [number, number, number];
/** Per-stage DPI indicator colours (eight RGB triples). */
export declare function ryunixSetDpiColorsFrame(sequence: number, colors: readonly string[]): Uint8Array;
export interface RyunixLightingEffect {
    code: number;
    name: string;
    brightness: boolean;
    speed: boolean;
    direction: boolean;
}
/** Effects the vendor app can address; which a model offers is `RYUNIX_LIGHTING_SCHEMES`. */
export declare const RYUNIX_LIGHTING_EFFECTS: ReadonlyMap<number, RyunixLightingEffect>;
/** Effect codes per model scheme in the vendor app; the XS Flow 2 Speed uses scheme 1. */
export declare const RYUNIX_LIGHTING_SCHEMES: Readonly<Record<number, readonly number[]>>;
export declare const RYUNIX_BRIGHTNESS_LEVELS: readonly [1, 2, 3, 4];
export declare const RYUNIX_SPEED_LEVELS: readonly [1, 2, 3];
export interface RyunixLightingSetting {
    effect: number;
    /** 1-4, used by effects with a brightness control. */
    brightness?: number;
    /** 1-3, used by effects with a speed control. */
    speed?: number;
    direction?: number;
}
export declare function ryunixSetLightingFrame(sequence: number, setting: RyunixLightingSetting): Uint8Array;
export declare const RYUNIX_SLEEP_MIN_MINUTES = 1;
export declare const RYUNIX_SLEEP_MAX_MINUTES = 15;
export interface RyunixPowerSetting {
    sleepMinutes: number;
    wakeOnMove: boolean;
    lightOnMove: boolean;
}
export declare function ryunixSetPowerFrame(sequence: number, setting: RyunixPowerSetting): Uint8Array;
export interface RyunixSensorOptions {
    angleSnapping: boolean;
    motionSync: boolean;
    rippleControl: boolean;
}
export declare function ryunixSetSensorOptionsFrame(sequence: number, options: RyunixSensorOptions): Uint8Array;
/** Restore factory settings. Not used by the driver; documented for completeness. */
export declare function ryunixResetFrame(sequence: number): Uint8Array;
/** A button action as the mouse stores it: three bytes `[kind, a, b]`. */
export type RyunixButtonCode = readonly [number, number, number];
/** Actions the vendor app offers, by display name. Keyboard shortcuts are `[0x70, modifier, HID key]`. */
export declare const RYUNIX_BUTTON_ACTIONS: ReadonlyMap<string, RyunixButtonCode>;
export declare function ryunixButtonActionName(code: RyunixButtonCode): string | null;
/**
 * Button positions in the order the firmware stores them (the vendor app sends
 * its buttons as 0,1,2,6,5,3,4,7,8, which is this order). Names follow the
 * physical layout in Amkette's XS Flow 2 Speed configurator: its buttons 4 and
 * 5 are the two small buttons under the wheel (default "show desktop" and "DPI
 * cycle"), 6 and 7 the thumb pair, 8 and 9 the wheel tilt. Its button 10, the
 * bottom mode switch, is left out so the 2.4 GHz/Bluetooth/USB switch cannot be
 * remapped away.
 */
export declare const RYUNIX_BUTTON_SLOTS: readonly [{
    readonly id: "Left";
    readonly name: "Left button";
    readonly factory: "Left click";
}, {
    readonly id: "Right";
    readonly name: "Right button";
    readonly factory: "Right click";
}, {
    readonly id: "Middle";
    readonly name: "Wheel button";
    readonly factory: "Middle click";
}, {
    readonly id: "Back";
    readonly name: "Back button";
    readonly factory: "Back";
}, {
    readonly id: "Forward";
    readonly name: "Forward button";
    readonly factory: "Forward";
}, {
    readonly id: "Upper";
    readonly name: "Upper centre button";
    readonly factory: "Show desktop";
}, {
    readonly id: "Dpi";
    readonly name: "DPI button";
    readonly factory: "DPI cycle";
}, {
    readonly id: "TiltLeft";
    readonly name: "Wheel tilt left";
    readonly factory: "Tilt left";
}, {
    readonly id: "TiltRight";
    readonly name: "Wheel tilt right";
    readonly factory: "Tilt right";
}];
export declare const RYUNIX_BUTTON_POSITIONS = 10;
/**
 * What each of the ten positions holds in the vendor app's default layout, in
 * firmware order. Position 9 is the bottom mode switch, which is not offered for
 * remapping but is part of every button write. The vendor app writes all ten
 * from this layout, so a write that has to fill positions it was not asked to
 * change uses these rather than 0xFF, whose meaning on this firmware is unknown.
 */
export declare const RYUNIX_BUTTON_FACTORY_CODES: readonly RyunixButtonCode[];
/**
 * Button table frames for the ten-position layout the XS Flow configurator
 * uses: positions 0-8 in a first frame (sub 0x02) and position 9 in a second
 * (sub 0x12). `positions[i]` is `null` for 0xFF 0xFF 0xFF, which the vendor app
 * writes for a button it has no assignment for.
 */
export declare function ryunixSetButtonsFrames(sequences: readonly [first: number, second: number], positions: ReadonlyArray<RyunixButtonCode | null>): [Uint8Array, Uint8Array];
//# sourceMappingURL=protocol.d.ts.map