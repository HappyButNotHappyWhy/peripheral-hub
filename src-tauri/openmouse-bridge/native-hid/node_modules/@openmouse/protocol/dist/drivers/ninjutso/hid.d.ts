import type { MouseLighting, MouseStatus } from "../mouse-types.ts";
type LiftOffDistance = NonNullable<MouseStatus["liftOffDistance"]>;
/**
 * NinjaForce-derived WebHID implementation for Sora V2/V3 and TEN-family mice.
 * Packet layouts are public and deterministic; hardware verification is still pending.
 */
export declare class NinjutsoHidClient {
    readonly canDisableSleep = false;
    readonly device: HIDDevice;
    private queue;
    private lastStatus;
    private profile;
    private effectiveProductId;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    get pollIntervalMs(): number;
    open(): Promise<void>;
    close(): Promise<void>;
    startNotifications(_onChange?: () => void): Promise<boolean>;
    isLegacy(): boolean;
    isWireless(): boolean;
    displayName(): string;
    getDpiOptions(): number[];
    getSupportedPollingRates(): number[];
    getSleepOptions(): readonly number[];
    getDebounceMaxMs(): number;
    readStatus(_live?: boolean): Promise<MouseStatus>;
    setDpi(dpi: number): Promise<number>;
    setPollingRate(rate: number): Promise<number>;
    setLiftOffDistance(value: LiftOffDistance): Promise<LiftOffDistance>;
    setMotionSync(enabled: boolean): Promise<boolean>;
    setSleepTimeout(seconds: number): Promise<number>;
    setNinjutsoSystemMode(mode: NonNullable<MouseStatus["ninjutsoSystemMode"]>): Promise<typeof mode>;
    setNinjutsoHyperClick(enabled: boolean): Promise<boolean>;
    setNinjutsoOpticalEngine(mode: "Standard" | "Burst"): Promise<typeof mode>;
    setNinjutsoSlamClick(level: NonNullable<MouseStatus["ninjutsoSlamClick"]>): Promise<typeof level>;
    setNinjutsoActiveDpiStage(stage: number): Promise<number>;
    setLighting(lighting: MouseLighting): Promise<MouseLighting>;
    private readCurrentStatus;
    private readLegacyStatus;
    private setCurrentDpi;
    private setLegacyDpi;
    private ensureEffectiveProductId;
    private readCurrent;
    private confirmCurrent;
    private readCurrentOptional;
    private sendCurrent;
    private setCurrentOption;
    private readCurrentLighting;
    private rgbToHex;
    private hexToRgb;
    private setControl;
    private readLegacySettings;
    private readLegacyFirmware;
    private decodeFirmware;
    private legacyRate;
    private decodeLod;
    private signedByte;
    private patch;
    private run;
}
export {};
//# sourceMappingURL=hid.d.ts.map