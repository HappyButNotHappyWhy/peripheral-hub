import type { MouseStatus } from "../mouse-types.ts";
export declare class EggWeHidClient {
    /** Max report rate for this model (OEM UI: 125 / 250 / 500 / 1000 Hz). */
    static readonly MAX_POLLING_HZ = 1000;
    private cmdDevice;
    private notifyDevice;
    private channelsResolved;
    private responseWaiter;
    /** Identity of the in-flight transaction; cleared by close() and replaced by the next one. */
    private activeRequest;
    private readonly onInputReport;
    readonly device: HIDDevice;
    constructor(device: HIDDevice);
    static fromAuthorizedDevices(devices: readonly HIDDevice[]): EggWeHidClient | null;
    static isSupported(device: HIDDevice): boolean;
    private static hasOp1EightKCommandReport;
    static isReceiverDevice(device: HIDDevice): boolean;
    static displayNameForDevice(device: HIDDevice): string;
    static pickDevices(devices: readonly HIDDevice[]): HIDDevice[];
    static supportScore(device: HIDDevice): number;
    get pollIntervalMs(): number;
    isWirelessPath(): boolean;
    ownsDevice(device: HIDDevice): boolean;
    displayName(): string;
    /**
     * Pair FF02 (cmd) + FF01 (notify) for this transport only.
     * Cable primary → cable peers; receiver primary → receiver peers.
     */
    bindPeers(devices: readonly HIDDevice[]): void;
    open(): Promise<void>;
    describeCollections(): string;
    getDpiOptions(): number[];
    get supportedPollingRates(): number[];
    readStatus(): Promise<MouseStatus>;
    setDpi(dpi: number): Promise<number>;
    setPollingRate(rate: number): Promise<number>;
    setLiftOffDistance(value: NonNullable<MouseStatus["liftOffDistance"]>): Promise<void>;
    close(): Promise<void>;
    private readProfile;
    private readProfileMemory;
    private readEeprom;
    private writeEeprom;
    private delay;
    private productMeta;
    private requireChannels;
    private resolvedChannels;
    private readBatteryOnce;
    private parseGetPowerResponse;
    private failWaiter;
    /**
     * A stale handle (sleep/resume, USB hiccup) rejects every write until the
     * device is re-enumerated. On a stale-handle error close the command channel,
     * reopen and retry once. `isCurrent` is checked after the reopen so a request
     * that timed out or was closed meanwhile is not resent.
     */
    private sendReportRecovering;
    private transact;
    private toHex;
    private static hasCmdChannel;
    private static hasNotifyChannel;
    private static usagePages;
    private static listFeatureReports;
    private static listInputReports;
    private static listReports;
    private static reportPayloadLength;
}
//# sourceMappingURL=egg-we-hid.d.ts.map