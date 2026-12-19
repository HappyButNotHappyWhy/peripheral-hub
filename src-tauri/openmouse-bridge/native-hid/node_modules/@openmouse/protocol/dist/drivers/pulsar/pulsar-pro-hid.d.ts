import type { MouseStatus } from "../mouse-types.ts";
import type { PulsarDeviceInfo } from "./pulsar-hid.ts";
export declare class PulsarProHidClient {
    private commandQueue;
    private dpiUpdateQueue;
    private readonly unsupportedQueries;
    private explicitlyClosed;
    private waiter;
    private readonly onInputReport;
    readonly device: HIDDevice;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    private get wired();
    open(): Promise<void>;
    describeCollections(): string;
    readDeviceInfo(): Promise<PulsarDeviceInfo>;
    readStatus(): Promise<MouseStatus>;
    getDpiOptions(): number[];
    setDpi(value: number): Promise<number>;
    /** Edits both axes of an enabled stage (0-based), preserving the active stage. */
    setDpiStageValue(stage: number, value: number): Promise<number>;
    /** Selects an enabled stage (0-based) without changing its stored DPI values. */
    setActiveDpiStage(stage: number): Promise<number>;
    private withDpiUpdate;
    private validateDpiStage;
    private readDpiConfiguration;
    private writeDpiStageValue;
    setPollingRate(value: number): Promise<number>;
    setLiftOffDistance(value: NonNullable<MouseStatus["liftOffDistance"]>): Promise<NonNullable<MouseStatus["liftOffDistance"]>>;
    setMotionSync(enabled: boolean): Promise<boolean>;
    setAngleSnapping(enabled: boolean): Promise<boolean>;
    setRippleControl(enabled: boolean): Promise<boolean>;
    setPerformanceMode(enabled: boolean): Promise<boolean>;
    setWheelAcceleration(enabled: boolean): Promise<boolean>;
    setAngleTuning(value: number): Promise<number>;
    setProfile(profile: number): Promise<number>;
    setLowBatteryWarning(value: number): Promise<number>;
    setRemoteLedMode(channel: 0 | 1, mode: number): Promise<number>;
    setDpiLed(mode: number, brightness: number, speed: number): Promise<void>;
    setDebounceTime(value: number): Promise<number>;
    setSleepTimeout(code: number): Promise<number>;
    setDongleLed(): Promise<boolean>;
    close(): Promise<void>;
    private setBoolean;
    private setValue;
    private query;
    private queryOptional;
    private queryParametersOptional;
    private applySettings;
    private command;
    private exchange;
    private sleepCode;
    private signalLevel;
    private formatVersion;
}
//# sourceMappingURL=pulsar-pro-hid.d.ts.map