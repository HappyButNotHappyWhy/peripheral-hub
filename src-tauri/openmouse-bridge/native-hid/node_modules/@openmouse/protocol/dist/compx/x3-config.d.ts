export declare const X3_REPORT: {
    readonly commit: 12;
    readonly sensor: 4;
    readonly power: 5;
    readonly polling: 6;
    readonly buttons: 8;
    readonly macro: 9;
};
export declare const X3_DPI_MIN = 50;
export declare const X3_DPI_MAX = 26000;
export declare const X3_DPI_STEP = 50;
export declare const X3_MAX_STAGES = 8;
export declare const X3_BUTTON_SLOTS = 18;
export declare const X3_MACRO_MAX_EVENTS = 50;
export declare const X3_RECEIVER_GAP_MS = 500;
export declare const X3_WIRED_GAP_MS = 15;
export declare const X3_MACRO_GAP_MS = 15;
export type X3Rgb = readonly [number, number, number];
export type X3Slot = readonly [number, number, number];
export type X3PollingHz = 125 | 250 | 500 | 1000;
export interface X3MacroEvent {
    usage: number;
    down: boolean;
}
export interface X3Settings {
    dpiStages: number[];
    enabledMask?: number;
    activeStage: number;
    stageColors: X3Rgb[];
    lod: 0 | 1;
    ripple: boolean;
    angleSnap: boolean;
    motionSync: boolean;
    pollingHz: X3PollingHz;
    sleepMinutes: number;
    deepSleepMinutes: number;
    debounceMs: number;
    buttons: X3Slot[];
}
export declare const X3_DEFAULT_COLORS: readonly X3Rgb[];
export declare const X3_FACTORY_BUTTONS: readonly X3Slot[];
export declare function defaultX3Settings(): X3Settings;
export declare function x3DpiToRaw(dpi: number): number;
export declare function x3RawToDpi(raw: number): number;
export declare function x3EnabledMask(s: Pick<X3Settings, "dpiStages" | "enabledMask">): number;
export declare function buildX3Commit(): Uint8Array;
export declare function buildX3Sensor(s: X3Settings): Uint8Array;
export declare function buildX3Power(s: Pick<X3Settings, "sleepMinutes" | "deepSleepMinutes" | "debounceMs">): Uint8Array;
export declare function buildX3Polling(hz: X3PollingHz): Uint8Array;
export declare function buildX3Buttons(buttons: readonly X3Slot[]): Uint8Array;
export declare function buildX3Burst(s: X3Settings): Uint8Array[];
export declare const X3_ACTION: {
    readonly off: 1;
    readonly left: 2;
    readonly right: 3;
    readonly middle: 4;
    readonly backward: 5;
    readonly forward: 6;
    readonly doubleClick: 7;
    readonly fire: 8;
    readonly scrollUp: 9;
    readonly scrollDown: 10;
    readonly dpiCycle: 13;
    readonly dpiUp: 14;
    readonly dpiDown: 15;
    readonly easyAim: 16;
    readonly mediaPlayer: 21;
    readonly nextTrack: 23;
    readonly playPause: 24;
    readonly mute: 26;
    readonly volumeUp: 27;
    readonly myComputer: 35;
    readonly browserHome: 37;
};
export declare const X3_MOD: {
    readonly ctrl: 1;
    readonly shift: 2;
    readonly alt: 4;
    readonly win: 8;
};
export declare function x3SimpleAction(code: number): X3Slot;
export declare function x3KeyboardAction(modifiers: number, hidKey: number): X3Slot;
export declare function x3MacroAction(slot: number): X3Slot;
export declare function buildX3MacroChunks(events: readonly X3MacroEvent[], slot?: number): Uint8Array[];
export interface X3Battery {
    rawByte: number;
    voltage: number;
    percent: number;
    charging: boolean;
}
export declare function x3VoltageToPercent(voltage: number): number;
export declare function parseX3Battery(data: Uint8Array): X3Battery | null;
export declare const X3_BUTTON_SLOT: Readonly<Record<string, number>>;
export declare const X3_MACRO_LABEL = "Macro";
export declare const X3_BUTTON_OPTIONS: readonly string[];
export declare function x3ParseActionLabel(label: string, macroSlot?: number): X3Slot | null;
export declare function x3ActionLabel(slot: X3Slot): string | null;
//# sourceMappingURL=x3-config.d.ts.map