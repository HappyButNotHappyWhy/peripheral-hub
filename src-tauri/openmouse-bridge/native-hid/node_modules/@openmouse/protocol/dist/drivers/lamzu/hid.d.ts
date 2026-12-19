import type { MagneticButtonsStatus, MagneticCalibrationProgress, MouseStatus } from "../mouse-types.ts";
import { type LunaFuryDpiStorage, type LunaFuryButtonPollingRate, type LunaFuryButton, type LunaFuryLightningMode, type LunaFuryWheelGuard, type LunaFuryReceiverLightMode, type LunaFuryBottomButtonMode, type CompaxDpiStage } from "@openmouse/protocol/lamzu";
type LiftOffDistance = NonNullable<MouseStatus["liftOffDistance"]>;
export type LamzuDpiStage = CompaxDpiStage;
export declare class LamzuHidClient {
    readonly canDisableSleep = false;
    private queue;
    private readonly staticReads;
    private lastStatus;
    private notifier;
    private notifyListener;
    private activeProfile;
    private onboardQueue;
    private pairedProductId;
    private pairedVendorId;
    readonly device: HIDDevice;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    private profile;
    private isSharedReceiver;
    open(): Promise<void>;
    close(): Promise<void>;
    startNotifications(onChange: () => void): Promise<boolean>;
    private once;
    displayName(): string;
    deviceBrand(): MouseStatus["brand"];
    maxDpi(): number;
    maxDpiStages(): number;
    getSleepOptions(): readonly number[];
    getDebounceMaxMs(): number;
    getSupportedPollingRates(): number[];
    getDpiOptions(): number[];
    isWireless(): boolean;
    readStatus(live?: boolean): Promise<MouseStatus>;
    private readStatusNow;
    private readLiveStatus;
    private requireLunaFury;
    private readLunaFury;
    private readLunaFurySettings;
    private readLunaFuryBottomButton;
    setLunaFuryBottomButtonMode(mode: LunaFuryBottomButtonMode): Promise<LunaFuryBottomButtonMode>;
    getLunaFuryButtonPollingRates(): LunaFuryButtonPollingRate[];
    private readLunaFuryButton;
    private readLunaFuryButtons;
    setButtonMapping(button: string, action: string): Promise<string>;
    setLunaFuryButtonPollingRate(hertz: LunaFuryButtonPollingRate): Promise<LunaFuryButtonPollingRate>;
    /** Serialize multi-report edits so a profile switch cannot split an edit. */
    private onboardOperation;
    /** Older shared setters join LunaFury's queue without changing other brands. */
    private profileOperation;
    private readDpiTable;
    private readLunaFuryStage;
    private patchDpiTable;
    private writeLunaFuryDpiTable;
    /** Restore enabled count and dormant slots in one bank-scoped transaction. */
    setLunaFuryDpiStorage(storage: LunaFuryDpiStorage): Promise<number>;
    setProfile(profile: number): Promise<number>;
    setActiveDpiStage(stage: number): Promise<number>;
    setDpiStageCount(count: number): Promise<number>;
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    setLunaFuryDpiStageAxes(stage: number, dpi: number, dpiY: number): Promise<number>;
    private setLunaFuryStageAxes;
    setLunaFurySeparateDpiAxes(enabled: boolean): Promise<boolean>;
    private patchLunaFury;
    setAngleTuning(degrees: number): Promise<number>;
    setLunaFuryLightningMode(mode: LunaFuryLightningMode): Promise<LunaFuryLightningMode>;
    setLunaFuryButtonDebounce(button: LunaFuryButton, milliseconds: number): Promise<number>;
    setLunaFuryWheelGuard(guard: LunaFuryWheelGuard): Promise<LunaFuryWheelGuard>;
    setPollingRate(pollingRateHz: number): Promise<number>;
    setLiftOffDistance(value: LiftOffDistance): Promise<LiftOffDistance>;
    setAngleSnapping(enabled: boolean): Promise<boolean>;
    setMotionSync(enabled: boolean): Promise<boolean>;
    setPerformanceMode(enabled: boolean): Promise<boolean>;
    setHyperMode(enabled: boolean): Promise<boolean>;
    setRippleControl(enabled: boolean): Promise<boolean>;
    setDongleLed(enabled: boolean): Promise<boolean>;
    private setFlag;
    setDebounceTime(milliseconds: number): Promise<number>;
    setSleepTimeout(seconds: number): Promise<number>;
    setDpi(dpi: number, dpiY?: number): Promise<number>;
    readMagnetic(profile?: number): Promise<MagneticButtonsStatus>;
    /** Press travel for one button, keeping its release travel. */
    setMagneticTriggerPoint(button: 0 | 1, point: number): Promise<number>;
    /** Release travel for one button; null makes the release follow the trigger point. */
    setMagneticReleasePoint(button: 0 | 1, point: number | null): Promise<number | null>;
    /** Rapid trigger in milliseconds; off is stored as 0. */
    setMagneticRapidTrigger(button: 0 | 1, enabled: boolean, milliseconds: number): Promise<{
        enabled: boolean;
        level: number;
    }>;
    /** Chooses magnetic or optical for each button. Magnetic needs a calibrated mouse. */
    setMagneticSwitchTypes(types: readonly ["magnetic" | "optical", "magnetic" | "optical"]): Promise<void>;
    /** Runs the manual calibration. Resolves on success, rejects with the mouse's own reason on failure. */
    calibrateMagneticButtons(onProgress: (progress: MagneticCalibrationProgress) => void, signal?: AbortSignal): Promise<void>;
    private currentProfile;
    private write;
    private patch;
    private stageIndex;
    private request;
    private exchange;
    private describe;
    private decodeDpiStages;
    private decodePollingRate;
    private decodeLiftOffDistance;
    private decodeSleepTimeout;
    private readPairedProduct;
    private readReceiverLight;
    setLunaFuryReceiverLightMode(mode: LunaFuryReceiverLightMode): Promise<LunaFuryReceiverLightMode>;
    private decodeFirmware;
    private copyDataView;
    private delay;
}
export {};
//# sourceMappingURL=hid.d.ts.map