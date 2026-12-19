import type { MouseLighting, MouseStatus } from "../mouse-types.js";
export interface AjazzAj200pOptions {
    replyTimeoutMs?: number;
    settleAfterWriteMs?: number;
}
/**
 * Native WebHID, with whole read/modify/write transactions serialized.
 * Writes await their acknowledgement BEFORE issuing a read-back request.
 * Unknown bytes and unrelated profile settings are always retained.
 */
export declare class AjazzAj200pHidClient {
    readonly device: HIDDevice;
    private queue;
    private readonly replyTimeoutMs;
    private readonly settleAfterWriteMs;
    private cancelPending;
    private epoch;
    private knownProfile;
    private wireless;
    private dpiOptions;
    constructor(device: HIDDevice, options?: AjazzAj200pOptions);
    static isSupported(device: HIDDevice): boolean;
    private get product();
    private get buttonNames();
    get supportedPollingRates(): number[];
    getDpiOptions(): number[];
    private validateDpi;
    getSleepOptions(): number[];
    getDebounceOptions(): number[];
    getDebounceMaxMs(): number;
    open(): Promise<void>;
    close(): Promise<void>;
    private transaction;
    private exchange;
    private info;
    private settings;
    private dpiTable;
    private keyTable;
    private actions;
    private beginEdit;
    private checkProfile;
    private writeBlock;
    private updateSettings;
    readStatus(): Promise<MouseStatus>;
    private lighting;
    setProfile(profile: number): Promise<number>;
    setButtonMapping(button: string, action: string): Promise<void>;
    setPollingRate(hz: number): Promise<number>;
    setActiveDpiStage(stage: number): Promise<number>;
    setDpiStageCount(count: number): Promise<number>;
    private editDpi;
    setDpi(dpi: number): Promise<number>;
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    setDpiStageAxes(stage: number, x: number, y: number): Promise<void>;
    setDpiStageColor(stage: number, color: string): Promise<void>;
    setLiftOffDistance(lod: NonNullable<MouseStatus["liftOffDistance"]>): Promise<void>;
    setDebounceTime(ms: number): Promise<number>;
    setMotionSync(enabled: boolean): Promise<boolean>;
    setAngleSnapping(enabled: boolean): Promise<boolean>;
    setPerformanceMode(enabled: boolean): Promise<boolean>;
    setSleepTimeout(seconds: number): Promise<number>;
    setLighting(lighting: MouseLighting): Promise<void>;
}
//# sourceMappingURL=aj200p-hid.d.ts.map