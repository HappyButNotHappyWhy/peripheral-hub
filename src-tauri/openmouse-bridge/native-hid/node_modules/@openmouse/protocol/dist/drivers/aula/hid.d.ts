import type { MouseStatus } from "../mouse-types.ts";
export declare class AulaSc380ProHidClient {
    readonly device: HIDDevice;
    private queue;
    readonly pollIntervalMs = 0;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    get supportedPollingRates(): number[];
    getDpiOptions(): number[];
    open(): Promise<void>;
    close(): Promise<void>;
    readStatus(): Promise<MouseStatus>;
    setPollingRate(hz: number): Promise<void>;
    setActiveDpiStage(stage: number): Promise<void>;
    setDpiStageValue(stage: number, dpi: number): Promise<void>;
    setDpiStageAxes(stage: number, x: number, y: number): Promise<void>;
    setDpi(dpi: number): Promise<void>;
    private identify;
    private isLinked;
    private readSettings;
    private read;
    private update;
    private run;
}
//# sourceMappingURL=hid.d.ts.map