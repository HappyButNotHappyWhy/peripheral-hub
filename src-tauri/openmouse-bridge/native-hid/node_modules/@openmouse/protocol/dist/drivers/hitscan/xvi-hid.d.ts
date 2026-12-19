import type { MouseStatus } from "../mouse-types.ts";
import { type HitscanXviClickTimings, type HitscanXviNotification } from "../../hitscan/xvi.ts";
import { type HitscanXviMacroEvent } from "../../hitscan/xvi-inputs.ts";
type LiftOffDistance = NonNullable<MouseStatus["liftOffDistance"]>;
export interface HitscanXviClientOptions {
    /** Unsolicited input-report listener; `startNotifications` also works. */
    onNotification?: (notification: HitscanXviNotification) => void;
}
export interface HitscanXviMacro {
    id: number;
    name: string | null;
    events: HitscanXviMacroEvent[] | null;
    /** Raw device event bytes, even when the event stream cannot be decoded. */
    bytes: Uint8Array<ArrayBuffer>;
    /** True when the stored stream is too large or uses unknown event types. */
    readOnly: boolean;
}
/**
 * Hitscan's current generation, as driven by control.hitscan.com release
 * `1.0.15-fe600431`. Vendor `0x3770`, 64-byte feature report 0, mouse device
 * id 2. This is separate from the native Hitscan Utility protocol in
 * `./hid.ts`: that one uses report 8 and checksummed flash records.
 *
 * Not tested on hardware. Every setter verifies by reading the value back and
 * throws on mismatch, so a wrong assumption fails loudly.
 */
export declare class HitscanXviHidClient {
    readonly device: HIDDevice;
    private queue;
    private opening;
    private disposed;
    private listening;
    private lastStatus;
    private readonly notify?;
    private readonly onInput;
    constructor(device: HIDDevice, options?: HitscanXviClientOptions);
    static isSupported(device: HIDDevice): boolean;
    get pollIntervalMs(): number;
    displayName(): string;
    deviceBrand(): MouseStatus["brand"];
    isWireless(): boolean;
    maxDpi(): number;
    getDpiOptions(): number[];
    getSupportedPollingRates(): number[];
    getSleepOptions(): number[];
    getDebounceMaxMs(): number;
    /** True when the interface carries input report 4 for unsolicited updates. */
    startNotifications(listener?: HitscanXviClientOptions["onNotification"]): boolean;
    private notifications?;
    open(): Promise<void>;
    close(): Promise<void>;
    /** Serializes complete command round trips. */
    private run;
    private transact;
    private patch;
    private optional;
    readStatus(live?: boolean): Promise<MouseStatus>;
    private readLiveStatus;
    private liftOffScale;
    private readSettings;
    private readButtonSet;
    private readButton;
    private writeFlag;
    private writeStages;
    setDpi(dpi: number): Promise<number>;
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    setDpiStageCount(count: number): Promise<number>;
    setActiveDpiStage(stage: number): Promise<number>;
    setDpiStageColor(stage: number, color: string): Promise<string>;
    setSeparateDpiAxes(enabled: boolean): Promise<boolean>;
    setPollingRate(hz: number): Promise<number>;
    setLiftOffDistance(value: LiftOffDistance): Promise<LiftOffDistance>;
    setSleepTimeout(seconds: number | null): Promise<number | null>;
    setAngleTuning(degrees: number): Promise<number>;
    setMotionSync(enabled: boolean): Promise<boolean>;
    setHyperMode(enabled: boolean): Promise<boolean>;
    setTrackingMode(enabled: boolean): Promise<boolean>;
    setScrollHighPerformance(enabled: boolean, timeoutMs?: number): Promise<boolean>;
    setSpdt(left: boolean, right: boolean): Promise<{
        left: boolean;
        right: boolean;
    }>;
    setClickTimings(timings: HitscanXviClickTimings): Promise<HitscanXviClickTimings>;
    readButtonBindings(): Promise<{
        mappings: Record<string, string>;
        options: string[];
        fixed: string[];
    }>;
    setButtonMapping(button: string, label: string): Promise<void>;
    setActiveProfile(profileId: number): Promise<number>;
    renameProfile(profileId: number, name: string): Promise<string>;
    /** Restores the profile's stored defaults; the caller should reread the status. */
    resetProfile(profileId?: number): Promise<void>;
    readBattery(): Promise<{
        percent: number;
        charging: boolean;
    } | null>;
    readMacros(): Promise<HitscanXviMacro[]>;
    private readMacroNow;
    /** Writes or creates a macro, then verifies bytes and name by reading them back. */
    writeMacro(input: {
        id?: number;
        name: string;
        events: readonly HitscanXviMacroEvent[];
    }): Promise<HitscanXviMacro>;
    deleteMacro(id: number): Promise<void>;
    private currentProfile;
}
export {};
//# sourceMappingURL=xvi-hid.d.ts.map