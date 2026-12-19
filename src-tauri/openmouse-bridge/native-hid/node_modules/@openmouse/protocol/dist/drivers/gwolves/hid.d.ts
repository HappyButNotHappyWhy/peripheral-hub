import type { MagneticButtonsStatus, MagneticCalibrationProgress, MouseStatus } from "../mouse-types.ts";
export declare class GWolvesHidClient {
    readonly device: HIDDevice;
    private waiter;
    /** Exposed so tests do not have to wait out the real delays. */
    calibrationTiming: {
        settleMs: number;
        noReadingsMs: number;
        idleMs: number;
        maxMs: number;
    };
    private receiverModelId;
    private readonly depthListeners;
    private readonly onInputReport;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    private get product();
    private get model();
    isWirelessPath(): boolean;
    get pollIntervalMs(): number;
    getDpiOptions(): number[];
    open(): Promise<void>;
    readStatus(): Promise<MouseStatus>;
    setDpi(dpi: number): Promise<number>;
    setPollingRate(rate: number): Promise<number>;
    setLiftOffDistance(value: NonNullable<MouseStatus["liftOffDistance"]>): Promise<NonNullable<MouseStatus["liftOffDistance"]>>;
    /**
     * Matches G-Wolves' web driver: its Set_MS_KeyFunction writes
     * [type, param hi, param lo, 0x55 checksum] at 96 + 4 * button, with the
     * same type and param values as Teevolution's table.
     */
    setButtonMapping(button: string, action: string): Promise<void>;
    /** True for the magnetic model. On the shared receiver the mouse behind it is asked once. */
    isMagnetic(): Promise<boolean>;
    readMagnetic(): Promise<MagneticButtonsStatus>;
    setMagneticTriggerPoint(button: 0 | 1, point: number): Promise<number>;
    setMagneticRapidTrigger(button: 0 | 1, enabled: boolean, level: number): Promise<{
        enabled: boolean;
        level: number;
    }>;
    /** Live press depth of the left and right button, 0 to 100, while the mouse streams it. */
    onButtonDepth(listener: (left: number, right: number) => void): () => void;
    /**
     * Starts the calibration and follows it by press depth. The mouse does not
     * report a result, so success means both buttons were seen fully pressed and
     * then fully released. Wired only, like G-Wolves' web driver.
     */
    calibrateMagneticButtons(onProgress: (progress: MagneticCalibrationProgress) => void, signal?: AbortSignal): Promise<void>;
    close(): Promise<void>;
    private readProfile;
    private read;
    private writeScalar;
    private write;
    private transact;
    private version;
    private failWaiter;
    private static reportLength;
}
//# sourceMappingURL=hid.d.ts.map