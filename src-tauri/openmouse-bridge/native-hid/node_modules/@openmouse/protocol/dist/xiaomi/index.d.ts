export declare const XIAOMI_VENDOR_ID = 10007;
/**
 * First byte of every 32-byte hidraw report. It is also the HID report ID
 * of the vendor control channel, so it doubles as `XIAOMI_REPORT_ID`.
 */
export declare const XIAOMI_HEADER = 77;
/**
 * Size of the raw hidraw buffer: 1 report-ID byte + 31 data bytes.
 * The codec builds and parses this 32-byte layout; the WebHID driver
 * strips the leading report-ID byte before calling `sendReport`.
 */
export declare const XIAOMI_PACKET_SIZE = 32;
/**
 * HID report ID of the vendor control channel (vendor page 0xFF00,
 * usage 2, 31-byte reports). The Qt app writes it as the first byte of
 * its 32-byte hidraw buffer; WebHID passes it as `sendReport`'s first
 * argument instead.
 */
export declare const XIAOMI_REPORT_ID = 77;
/** Data size of one control report, excluding the report-ID byte. */
export declare const XIAOMI_REPORT_DATA_SIZE: number;
export interface XiaomiDeviceDefinition {
    name: string;
    wireless: boolean;
    verified: boolean;
}
/**
 * Product IDs of the Mi Gaming Mouse. The wired PID is verified on hardware;
 * the wireless PID is reported by the reference app as "NOT WORKING IN
 * WIRELESS MODE, BUT COMMANDS EXEC SUCCESSFULLY", so it is unverified.
 */
export declare const XIAOMI_DEVICES: ReadonlyMap<number, XiaomiDeviceDefinition>;
export declare const XIAOMI_PRODUCT_IDS: ReadonlySet<number>;
/** Wire zone ids. */
export declare const XIAOMI_LIGHTING_DEVICES: {
    readonly TAIL: 0;
    readonly WHEEL: 1;
};
export type XiaomiLightingDevice = keyof typeof XIAOMI_LIGHTING_DEVICES;
/**
 * Logical effect values. 4 is a gap in the firmware's enum; the wire value is
 * `effect + (effect > 3 ? 1 : 0)`, so the wire gaps are 4 and 5.
 */
export declare const XIAOMI_EFFECTS: readonly [0, 1, 2, 3, 5, 6];
export type XiaomiEffect = (typeof XIAOMI_EFFECTS)[number];
/** Effects each zone accepts. The wheel only supports Off and Static. */
export declare const XIAOMI_EFFECTS_BY_DEVICE: Record<XiaomiLightingDevice, readonly XiaomiEffect[]>;
/** Blink speed, 1 (slowest) to 8 (fastest). */
export declare const XIAOMI_SPEEDS: readonly [1, 2, 3, 4, 5, 6, 7, 8];
export declare function xiaomiEffectToWire(effect: number): number;
export declare function xiaomiEffectFromWire(wire: number): number;
/**
 * Supported rates in wire order: index `i` is encoded on the wire as the byte
 * `1 << i`. Display order is the reverse (ascending).
 */
export declare const XIAOMI_POLLING_RATES: readonly [1000, 500, 250, 125];
export declare function xiaomiPollingRateToWire(hz: number): number;
export declare function xiaomiPollingRateFromWire(byte: number): number;
export declare const XIAOMI_DPI_STEP = 50;
export declare const XIAOMI_DPI_LEVELS = 5;
export declare const XIAOMI_DPI_MIN = 50;
export declare const XIAOMI_DPI_MAX = 7200;
export declare function xiaomiDpiToWire(dpi: number): number;
export declare function xiaomiDpiFromWire(byte: number): number;
/** Wire button ids. Left and right click are not bindable in the reference app but the firmware allows it. */
export declare const XIAOMI_BUTTONS: {
    readonly LEFT: 0;
    readonly RIGHT: 1;
    readonly SCROLL: 2;
    readonly M5: 3;
    readonly M4: 4;
    readonly RISE_DPI: 5;
    readonly LOWER_DPI: 6;
    readonly AIMING: 7;
};
/**
 * Binding modes. Values 0x0001-0x0008 and 0x0101-0x010c are direct key
 * combos; 0x0100 is a custom combo (modifier + key); 0x0200/0x0201 are macros
 * (with and without per-event delay).
 */
export declare const XIAOMI_KEY_COMBOS: {
    readonly LEFT_CLICK: 1;
    readonly RIGHT_CLICK: 2;
    readonly MIDDLE_CLICK: 3;
    readonly MOVE_BACK: 4;
    readonly MOVE_FORWARD: 5;
    readonly RISE_DPI: 6;
    readonly LOWER_DPI: 7;
    readonly TURN_DPI: 8;
    readonly ALT_F4: 257;
    readonly WIN_D: 258;
    readonly CTRL_TAB: 259;
    readonly CTRL_SHIFT_TAB: 260;
    readonly CTRL_X: 261;
    readonly CTRL_V: 262;
    readonly CTRL_Z: 263;
    readonly CTRL_Y: 264;
    readonly CTRL_C: 265;
    readonly VOLUME_UP: 266;
    readonly VOLUME_DOWN: 267;
    readonly SILENT_MODE: 268;
    readonly CUSTOM_KEY_COMBO: 256;
    readonly MACROS_NO_DELAY: 512;
    readonly MACROS_WITH_DELAY: 513;
};
/** Modifier bitmask for custom key combos. */
export declare const XIAOMI_KEY_MODIFIERS: {
    readonly LEFT_CTRL: 1;
    readonly LEFT_SHIFT: 2;
    readonly LEFT_ALT: 4;
    readonly LEFT_WIN: 8;
    readonly RIGHT_CTRL: 16;
    readonly RIGHT_SHIFT: 32;
    readonly RIGHT_ALT: 64;
    readonly RIGHT_WIN: 128;
};
/** HID keyboard usage codes for custom key combos. */
export declare const XIAOMI_KEY_CODES: {
    readonly CTRL_BREAK: 3;
    readonly A: 4;
    readonly B: 5;
    readonly C: 6;
    readonly D: 7;
    readonly E: 8;
    readonly F: 9;
    readonly G: 10;
    readonly H: 11;
    readonly I: 12;
    readonly J: 13;
    readonly K: 14;
    readonly L: 15;
    readonly M: 16;
    readonly N: 17;
    readonly O: 18;
    readonly P: 19;
    readonly Q: 20;
    readonly R: 21;
    readonly S: 22;
    readonly T: 23;
    readonly U: 24;
    readonly V: 25;
    readonly W: 26;
    readonly X: 27;
    readonly Y: 28;
    readonly Z: 29;
    readonly ONE: 30;
    readonly TWO: 31;
    readonly THREE: 32;
    readonly FOUR: 33;
    readonly FIVE: 34;
    readonly SIX: 35;
    readonly SEVEN: 36;
    readonly EIGHT: 37;
    readonly NINE: 38;
    readonly ZERO: 39;
    readonly ENTER: 40;
    readonly ESCAPE: 41;
    readonly BACKSPACE: 42;
    readonly TAB: 43;
    readonly SPACE: 44;
    readonly SUB: 45;
    readonly EQUAL: 46;
    readonly SQR_BRKT_OPEN: 47;
    readonly SQR_BRKT_CLOSE: 48;
    readonly BACKSLASH: 49;
    readonly SEMICOLON: 51;
    readonly APOSTROPHE: 52;
    readonly BACKTICK: 53;
    readonly COMMA: 54;
    readonly DOT: 55;
    readonly SLASH: 56;
    readonly CAPS_LOCK: 57;
    readonly F1: 58;
    readonly F2: 59;
    readonly F3: 60;
    readonly F4: 61;
    readonly F5: 62;
    readonly F6: 63;
    readonly F7: 64;
    readonly F8: 65;
    readonly F9: 66;
    readonly F10: 67;
    readonly F11: 68;
    readonly F12: 69;
    readonly PRINT_SCREEN: 70;
    readonly SCROLL_LOCK: 71;
    readonly PAUSE: 72;
    readonly INSERT: 73;
    readonly HOME: 74;
    readonly PAGE_UP: 75;
    readonly DELETE: 76;
    readonly END: 77;
    readonly PAGE_DOWN: 78;
    readonly RIGHT_ARROW: 79;
    readonly LEFT_ARROW: 80;
    readonly DOWN_ARROW: 81;
    readonly UP_ARROW: 82;
    readonly NUM_LOCK: 83;
    readonly NUMPAD_DIV: 84;
    readonly NUMPAD_MULT: 85;
    readonly NUMPAD_SUB: 86;
    readonly NUMPAD_ADD: 87;
    readonly NUMPAD_ENTER: 88;
    readonly NUMPAD_1: 89;
    readonly NUMPAD_2: 90;
    readonly NUMPAD_3: 91;
    readonly NUMPAD_4: 92;
    readonly NUMPAD_5: 93;
    readonly NUMPAD_6: 94;
    readonly NUMPAD_7: 95;
    readonly NUMPAD_8: 96;
    readonly NUMPAD_9: 97;
    readonly NUMPAD_0: 98;
    readonly NUMPAD_DOT: 99;
    readonly LESS: 100;
    readonly APPS_MENU: 101;
    readonly LEFT_CTRL: 224;
    readonly LEFT_SHIFT: 225;
    readonly LEFT_ALT: 226;
    readonly LEFT_WIN: 227;
    readonly RIGHT_CTRL: 228;
    readonly RIGHT_SHIFT: 229;
    readonly RIGHT_ALT: 230;
    readonly RIGHT_WIN: 231;
};
/** Display names of the bindable buttons, indexed by wire button id. */
export declare const XIAOMI_BUTTON_NAMES: readonly ["Left", "Right", "Scroll", "M5", "M4", "Rise DPI", "Lower DPI", "Aiming"];
/**
 * The preset key combos a button can be mapped to, in display order. Custom
 * combos and macros are not presets: they are shown via
 * {@link xiaomiBindingLabel} and cannot be selected from the list.
 */
export declare const XIAOMI_BUTTON_ACTIONS: ReadonlyArray<{
    label: string;
    combo: number;
}>;
/**
 * Human-readable label for a binding: the preset label for direct key combos,
 * `Custom (…)` for a custom combo, `Macro (N events)` for macros. Returns
 * `undefined` for unknown modes so callers can fall back to "Unknown".
 */
export declare function xiaomiBindingLabel(binding: XiaomiBinding): string | undefined;
export interface XiaomiBinding {
    /** Binding mode (a key combo, 0x0100 custom, or 0x0200/0x0201 macro). */
    mode: number;
    /** Macro size in bytes, present for macro modes. */
    macroSize?: number;
    /** Modifier bitmask, present for the custom-combo mode. */
    modifiers?: number;
    /** HID keyboard usage, present for the custom-combo mode. */
    key?: number;
}
/**
 * HID report ID of the macro channel. The Qt app writes it as the first byte
 * of its 64-byte hidraw buffer; WebHID passes it as `sendReport`'s first
 * argument instead.
 */
export declare const XIAOMI_MACRO_REPORT_ID = 87;
/** Size of the raw hidraw macro buffer: 1 report-ID byte + 63 data bytes. */
export declare const XIAOMI_MACRO_PACKET_SIZE = 64;
/** Data size of one macro report, excluding the report-ID byte. */
export declare const XIAOMI_MACRO_REPORT_DATA_SIZE: number;
/** Fixed header length of a macro packet (bytes 0-7). */
export declare const XIAOMI_MACRO_HEADER_LENGTH = 8;
/** Size of one macro event on the wire: [key, state, delay_hi, delay_lo]. */
export declare const XIAOMI_MACRO_EVENT_SIZE = 4;
/** Max event bytes per macro packet: 64 - 8 = 56. */
export declare const XIAOMI_MACRO_MAX_EVENT_BYTES: number;
/** Max events per macro packet: 56 / 4 = 14. */
export declare const XIAOMI_MACRO_MAX_EVENTS_PER_PACKET: number;
/**
 * A single macro event. `state` is 0 (pressed) or 1 (released). `delayMs` is
 * the delay before this event, meaningful only for the with-delay macro mode
 * and always 0 for the first event.
 */
export interface XiaomiMacroEvent {
    key: number;
    state: 0 | 1;
    delayMs: number;
}
/** Decoded macro chunk: the event-byte count and the events it carries. */
export interface XiaomiMacroChunk {
    /** Number of event bytes in this packet (byte 3 of the reply). */
    packetSize: number;
    events: XiaomiMacroEvent[];
}
/**
 * Split a macro into packets of at most {@link XIAOMI_MACRO_MAX_EVENTS_PER_PACKET}
 * events, in order. The driver writes one packet per chunk.
 */
export declare function xiaomiMacroPackets(events: readonly XiaomiMacroEvent[]): XiaomiMacroEvent[][];
export declare function xiaomiHexColorToRgb(color: string): [number, number, number];
export declare function xiaomiRgbToHexColor(rgb: readonly [number, number, number]): string;
export declare function xiaomiReadLightingRequest(device: number): Uint8Array;
export declare function xiaomiReadBatteryRequest(): Uint8Array;
export declare function xiaomiReadPollingRequest(): Uint8Array;
export declare function xiaomiReadDpiRequest(): Uint8Array;
export declare function xiaomiReadBindingRequest(button: number): Uint8Array;
export declare function xiaomiWriteLightingRequest(device: number, effect: number, speed: number, rgb: readonly [number, number, number]): Uint8Array;
export declare function xiaomiWritePollingRequest(hz: number): Uint8Array;
export declare function xiaomiWriteDpiRequest(levels: readonly number[], active: number): Uint8Array;
export declare function xiaomiWriteBindingRequest(button: number, combo: number, modifiers: number, key: number): Uint8Array;
export interface XiaomiLighting {
    effect: number;
    speed: number;
    color: [number, number, number];
}
export declare function xiaomiDecodeLighting(data: Uint8Array): XiaomiLighting;
export declare function xiaomiDecodeBattery(data: Uint8Array): number;
export declare function xiaomiDecodePolling(data: Uint8Array): number;
export interface XiaomiDpi {
    levels: number[];
    active: number;
}
export declare function xiaomiDecodeDpi(data: Uint8Array): XiaomiDpi;
export declare function xiaomiDecodeBinding(data: Uint8Array): XiaomiBinding;
/**
 * Build a macro read request (0x57 0xf0 0x0d). `offset` is the cumulative
 * event-byte offset to resume from; `chunkSize` is the number of event bytes
 * to request (max {@link XIAOMI_MACRO_MAX_EVENT_BYTES}). The device replies
 * with a 64-byte packet whose byte 3 is the number of event bytes returned.
 */
export declare function xiaomiReadMacroRequest(offset: number, chunkSize: number): Uint8Array;
/**
 * Build a macro write packet (0x57 0xf1 0x0d). `offset` is the cumulative
 * event-byte offset of this packet; `events` holds at most
 * {@link XIAOMI_MACRO_MAX_EVENTS_PER_PACKET} events. Each event is encoded as
 * [key, state, delay_hi, delay_lo]. The device does not reply.
 */
export declare function xiaomiWriteMacroRequest(offset: number, events: readonly XiaomiMacroEvent[]): Uint8Array;
/**
 * Decode a macro read reply. Byte 3 is the number of event bytes in the
 * packet (0, 4, 8, …); events start at byte 8. A `packetSize` of 0 signals
 * the end of the macro.
 */
export declare function xiaomiDecodeMacroChunk(data: Uint8Array): XiaomiMacroChunk;
//# sourceMappingURL=index.d.ts.map