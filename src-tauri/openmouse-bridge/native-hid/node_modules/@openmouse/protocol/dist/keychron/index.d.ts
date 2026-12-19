/** Nape Pro VIA codec. Do not reuse these keymap/layer helpers for M-series Keychron mice. */
export declare const KEYCHRON_VENDOR_ID = 13364;
export declare const KEYCHRON_RAW_USAGE_PAGE = 65376;
export declare const KEYCHRON_RAW_USAGE = 97;
export declare const KEYCHRON_REPORT_ID = 0;
export declare const KEYCHRON_PACKET_LENGTH = 32;
/** Keychron M6 wired control interface and report layout, verified on PID 0xd060. */
export declare const KEYCHRON_M6_PRODUCT_ID = 53344;
/** Link-KM receiver paired with the Keychron M6, verified on 2.4 GHz. */
export declare const KEYCHRON_M6_RECEIVER_PRODUCT_ID = 53289;
export declare const KEYCHRON_M6_USAGE_PAGE = 65473;
export declare const KEYCHRON_M6_USAGE = 1;
export declare const KEYCHRON_M6_COMMAND_REPORT_ID = 179;
export declare const KEYCHRON_M6_COMMAND_RESPONSE_REPORT_ID = 180;
export declare const KEYCHRON_M6_SETTINGS_REPORT_ID = 181;
export declare const KEYCHRON_M6_SETTINGS_RESPONSE_REPORT_ID = 182;
export declare const KEYCHRON_M6_STATUS_COMMAND = 6;
export declare const KEYCHRON_M6_STATUS_PACKET_LENGTH = 63;
/**
 * The M6's protocol is Launcher's "8k" one, which every Keychron mouse with a
 * 0xffc1 collection speaks. Launcher's "1k" protocol is the same command set
 * on usage page 0x8c: 20-byte feature report 0x51 for settings and 64-byte
 * feature report 0x52 for buttons. Launcher prefers 0xffc1, then 0x8c, then
 * the 4K family's 0xff0a when a device offers more than one.
 */
export declare const KEYCHRON_1K_USAGE_PAGE = 140;
export declare const KEYCHRON_1K_USAGE = 1;
export declare const KEYCHRON_1K_REPORT_ID = 81;
export declare const KEYCHRON_1K_BUTTON_REPORT_ID = 82;
/** Default function Launcher's config gives a button; it also names the button. */
export type KeychronButtonId = "left" | "right" | "middle" | "backward" | "forward" | "leftTilt" | "rightTilt" | "upScroll" | "downScroll" | "leftScroll" | "rightScroll" | "dpiLoop" | "pageUp" | "pageDown" | "swichLight";
/**
 * One row per product ID from Launcher's per-model config
 * (launcher.keychron.com/static/device/<vid << 16 | pid>/json/v3.json), named
 * as Launcher's product list names it. Neither says which of the two
 * protocols a model speaks; the collection it exposes decides that.
 */
export interface KeychronLauncherMouse {
    productId: number;
    name: string;
    /** dpi.limit */
    dpi: readonly [min: number, max: number];
    /** The highest rate in dpi.reportRate. */
    maxPollingHz: number;
    /** sys.lod stops written as the 2-bit lift-off code: [code, millimetres]. */
    lod?: ReadonlyArray<readonly [code: number, millimetres: number]>;
    /** sys.lod stops written as the lift-off level byte, on firmware that flags it: [level, millimetres]. */
    lodLevels?: ReadonlyArray<readonly [level: number, millimetres: number]>;
    /** keys: button index and its default function. */
    buttons: ReadonlyArray<readonly [index: number, id: KeychronButtonId]>;
    /** light: the effect codes the model offers. */
    light?: readonly number[];
    /** sys.disSensor: Launcher hides ripple control, angle snapping and motion sync. */
    noSensorOptions?: true;
}
/**
 * The M6 (0xd060) is the only row confirmed on hardware; its config lists 1
 * and 2 mm, but lift-off code 3 (0.7 mm) round-tripped on the mouse too.
 */
export declare const KEYCHRON_LAUNCHER_MICE: readonly KeychronLauncherMouse[];
/** Receivers in Launcher's product list (category "Bridge"). */
export declare const KEYCHRON_RECEIVERS: Map<number, string>;
/**
 * Keychron's 4K mice speak Launcher's "4k" protocol on this collection: the
 * Nordic DMS v1 framing the Orbital driver also uses (64-byte report 0, 0xA1
 * checksum, 0x40 on byte 0 to route through the receiver). Decoded from
 * Keychron Launcher, not yet confirmed on hardware.
 */
export declare const KEYCHRON_4K_USAGE_PAGE = 65290;
export declare const KEYCHRON_4K_USAGE = 1;
/**
 * Wired product ID of each 4K model and the model ID its firmware reports in
 * the version reply, which is how a receiver says what it is paired with
 * (Launcher's receiver table). 0xd041 is the aluminium M3 Mini 4K.
 */
export declare const KEYCHRON_4K_MICE: ReadonlyArray<{
    productId: number;
    modelId: number;
    name: string;
}>;
/**
 * Mice on Launcher's "8k_nordic" protocol: the same 0xff0a collection and
 * framing as the 4K family, with Orbital's DMS v2 settings layout. The G3 Air
 * config forces that protocol by name; Launcher's product list describes the
 * mouse as "54L" (nRF54L15).
 */
export declare const KEYCHRON_8K_NORDIC_MICE: ReadonlyArray<{
    productId: number;
    name: string;
}>;
/**
 * Ultra-Link 8K receivers from Keychron's product list. 0xd05b is listed with
 * an nRF54LM20A, the receiver half of the 54L platform; 0xd078 was added next
 * to the G3 Air. Neither pairing is confirmed on hardware.
 */
export declare const KEYCHRON_8K_NORDIC_RECEIVER_PRODUCT_IDS: readonly number[];
export declare const KEYCHRON_8K_NORDIC_PRODUCT_IDS: readonly number[];
/** Lemokey, Keychron's gaming brand; an 8K Nordic handshake carries either vendor ID. */
export declare const LEMOKEY_VENDOR_ID = 13869;
export declare const KEYCHRON_PRODUCTS: Map<number, {
    name: string;
    receiver?: boolean;
}>;
export declare const KEYCHRON_NAPE_PRODUCTS: Map<number, {
    name: string;
    receiver?: boolean;
}>;
export declare const KEYCHRON_COMMAND: {
    readonly firmwareVersion: 161;
    readonly getCurrentLayer: 163;
    readonly miscGroup: 167;
};
/** Standard VIA opcodes used by Nape for keymap metadata (not the 0xA7 misc group). */
export declare const KEYCHRON_VIA_COMMAND: {
    readonly getKeycode: 4;
    readonly setKeycode: 5;
    readonly getLayerCount: 17;
    readonly getBuffer: 18;
    readonly getEncoder: 20;
    readonly setEncoder: 21;
};
export declare const KEYCHRON_NAPE_COMMAND: {
    readonly getOrientation: 32;
    readonly getDpiStage: 33;
    readonly setDpiStage: 34;
    readonly setDpiValue: 35;
    readonly getDpiValue: 36;
    readonly setLayer: 45;
    readonly getBattery: 49;
    readonly setOrientation: 52;
    readonly getCustomDpi: 54;
    readonly setCustomDpi: 55;
    readonly getLayerOrientation: 56;
    readonly setLayerOrientation: 57;
};
/** Sensor heading is stored per layer in 45° steps (0–7 → 0°–315°). */
export declare const KEYCHRON_NAPE_ORIENTATION_STEPS = 8;
export declare const KEYCHRON_NAPE_ORIENTATION_STEP_DEGREES = 45;
/**
 * Nape Pro exposes eight user layers (1–8). VIA may report a spare slot at
 * index 0; GET_CURRENT_LAYER and keymap/encoder commands use the same 1–8
 * index. Keychron Launcher writes GET_BUFFER offset 14 * 3 when the mouse
 * reports current layer 3.
 */
export declare const KEYCHRON_NAPE_LAYER_COUNT = 8;
export declare const KEYCHRON_MISC_COMMAND: {
    readonly getSleep: 11;
    readonly setSleep: 12;
    readonly getPolling: 13;
    readonly setPolling: 14;
};
export declare const KEYCHRON_POLLING_TABLE: readonly [8000, 4000, 2000, 1000, 500, 250, 125];
/** Nape Pro only — observed on firmware v1.2.6-ZK (stage 5 stores 4000). Other Keychron mice should define their own ranges. */
export declare const KEYCHRON_NAPE_DPI_MIN = 50;
export declare const KEYCHRON_NAPE_DPI_MAX = 4000;
export declare const KEYCHRON_NAPE_DPI_STEP = 50;
export declare const KEYCHRON_NAPE_SLEEP_MIN_SECONDS = 60;
export declare const KEYCHRON_NAPE_SLEEP_MAX_SECONDS: number;
export declare const KEYCHRON_NAPE_SLEEP_OPTIONS: readonly [60, 120, 300, 600, 1800, 3600, 7200, 18000, 43200];
export declare function keychronPacket(command: readonly number[]): Uint8Array<ArrayBuffer>;
export declare function keychronDecodePolling(response: Uint8Array): {
    rateHz: number;
    supported: number[];
};
export declare function keychronDecodeFirmware(response: Uint8Array): string | null;
export declare function keychronDecodeBattery(response: Uint8Array): {
    percent: number;
    state: "Charging" | "Full" | "Discharging";
};
export declare function keychronDecodeSleepTimeout(response: Uint8Array): number;
export declare function keychronEncodeSleepTimeout(seconds: number): number[];
export declare function keychronDecodeLayerCount(response: Uint8Array): number;
export declare function keychronDecodeCurrentLayer(response: Uint8Array): number;
export declare function keychronEncodeSetLayer(layer: number): number[];
export declare function keychronOrientationIndex(index: number): number;
export declare function keychronOrientationDegrees(index: number): number;
export declare function keychronOrientationLabel(index: number): string;
export declare const KEYCHRON_NAPE_ORIENTATION_OPTIONS: {
    index: number;
    degrees: number;
    label: string;
}[];
export declare function keychronDecodeOrientationIndex(response: Uint8Array): number;
export declare function keychronEncodeSetOrientation(index: number): number[];
export declare function keychronEncodeGetLayerOrientation(layer: number): number[];
export declare function keychronEncodeSetLayerOrientation(layer: number, index: number): number[];
/** Nape VIA keymap is 7 packed columns; the overlay exposes the first six. */
export declare const KEYCHRON_NAPE_KEYMAP_COLUMNS = 7;
export declare const KEYCHRON_NAPE_KEYMAP_BUFFER_SIZE: number;
export declare const KEYCHRON_NAPE_KEY_CONTROLS: readonly [{
    readonly col: 0;
    readonly name: "03";
}, {
    readonly col: 1;
    readonly name: "04";
}, {
    readonly col: 2;
    readonly name: "01";
}, {
    readonly col: 3;
    readonly name: "02";
}, {
    readonly col: 4;
    readonly name: "M1";
}, {
    readonly col: 5;
    readonly name: "M2";
}];
export declare const KEYCHRON_NAPE_ENCODER_ID = 0;
export declare const KEYCHRON_NAPE_ENCODER_CCW = 0;
export declare const KEYCHRON_NAPE_ENCODER_CW = 1;
/** VIA protocol 12 QMK keycodes confirmed on Nape Pro firmware v1.2.6-ZK. */
export declare const KEYCHRON_QK_USER = 32256;
export declare const KEYCHRON_QK_MOMENTARY = 21024;
export declare const KEYCHRON_NAPE_KEYCODE: {
    readonly no: 0;
    readonly mute: 168;
    readonly volumeUp: 169;
    readonly volumeDown: 170;
    readonly leftClick: 209;
    readonly rightClick: 210;
    readonly middleClick: 211;
    readonly backward: 212;
    readonly forward: 213;
    readonly scrollUp: 217;
    readonly scrollDown: 218;
    readonly scrollLeft: 219;
    readonly scrollRight: 220;
    readonly dpiNext: number;
    readonly dpiPrev: number;
    readonly pollingPrev: number;
    readonly pollingNext: number;
    readonly orientationCycle: number;
    readonly dpiCycle: number;
    readonly pollingCycle: number;
    readonly doubleClick: number;
    readonly customDpi: number;
    readonly gestureMode: number;
    readonly scrollMode: number;
};
export declare const KEYCHRON_NAPE_BUTTON_ACTIONS: readonly ["Disabled", "Left click", "Right click", "Middle click", "Back", "Forward", "Double left click", "Scroll up", "Scroll down", "Scroll left", "Scroll right", "Volume up", "Volume down", "Mute", "Scroll mode", "Gesture mode", "DPI cycle", "DPI up", "DPI down", "Polling cycle", "Polling up", "Polling down", "Cycle orientation"];
export type KeychronNapeButtonAction = (typeof KEYCHRON_NAPE_BUTTON_ACTIONS)[number];
export interface KeychronNapeMappedControl {
    keycode: number;
    action: KeychronNapeButtonAction | "Custom";
}
export interface KeychronNapeLayerKeymap {
    layer: number;
    keys: Array<KeychronNapeMappedControl & {
        col: number;
        name: string;
    }>;
    wheel: {
        ccw: KeychronNapeMappedControl;
        cw: KeychronNapeMappedControl;
    };
    /** Saved sensor heading for this layer, 0–7 (0°–315°). */
    orientationIndex: number;
}
export declare function keychronUserLayerToVia(layer: number): number;
/** Firmware layers are 1–8; the UI and Launcher label them 0–7. */
export declare function keychronLayerDisplayIndex(layer: number): number;
export declare function keychronLayerLabel(layer: number): string;
export declare function keychronActionForKeycode(keycode: number): KeychronNapeButtonAction | "Custom";
export declare function keychronKeycodeForAction(action: KeychronNapeButtonAction): number;
export declare function keychronMappedControl(keycode: number): KeychronNapeMappedControl;
export declare function keychronLayerKeymapFromCodes(layer: number, columnCodes: readonly number[], ccw: number, cw: number, orientationIndex?: number): KeychronNapeLayerKeymap;
export declare function keychronEncodeGetBuffer(viaLayer: number): number[];
export declare function keychronDecodeKeymapBuffer(response: Uint8Array): number[];
export declare function keychronEncodeGetKeycode(viaLayer: number, col: number): number[];
export declare function keychronEncodeSetKeycode(viaLayer: number, col: number, keycode: number): number[];
export declare function keychronEncodeGetEncoder(viaLayer: number, clockwise: boolean): number[];
export declare function keychronEncodeSetEncoder(viaLayer: number, clockwise: boolean, keycode: number): number[];
export declare function keychronDecodeKeycodeReply(response: Uint8Array): number;
export { KEYCHRON_RECEIVER_KEYS, KEYCHRON_RECEIVER_MODIFIERS } from "./receiver-keys.ts";
//# sourceMappingURL=index.d.ts.map