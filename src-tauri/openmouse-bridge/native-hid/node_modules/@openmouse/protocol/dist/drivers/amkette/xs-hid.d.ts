import type { MouseLighting, MouseLightingMode, MouseStatus } from "../mouse-types.ts";
type LiftOffLevel = NonNullable<MouseStatus["liftOffDistance"]>;
/** Forget what this session wrote, e.g. between tests. */
export declare function resetAmketteXsWriteState(productId?: number): void;
/** True when the product string names an Amkette XS model; never inferred from IDs. */
export declare function isAmketteDevice(device: {
    productName?: string | null;
}): boolean;
/**
 * The Amkette XS firmware on 0x04F3, which shares its IDs and wire protocol with
 * the Ryunix Kyu Pro MX1 (see `docs/amkette-xs-flow-testing.md`). It is told
 * apart by its configuration collection on usage 0x00, seen on all three paths
 * of an XS Flow 2 Speed; the Kyu Pro MX1 (usage 0xC7) keeps its own read-only
 * driver.
 */
export declare class AmketteXsHidClient {
    readonly device: HIDDevice;
    private telemetry;
    /** Counts decoded status reports, so a read can wait for one it asked for. */
    private telemetryCount;
    /** `open()` has asked for a report that no status read has waited for yet. */
    private openRequestPending;
    private listening;
    private sequence;
    private telemetryWaiters;
    private onChange;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    private readonly onInputReport;
    open(): Promise<void>;
    /**
     * Runs after the commands already queued, so a pending write finishes all its
     * frames rather than reopening the mouse once it is closed.
     */
    close(): Promise<void>;
    /**
     * The mouse sends status only when asked (feature report 0x05), not when it
     * changes, so there is nothing to subscribe to: callers keep polling
     * `readStatus`, which asks for a fresh report each time. The callback still
     * fires on any report that does arrive.
     */
    startNotifications(onChange?: () => void): Promise<boolean>;
    /**
     * Always Amkette: the driver is chosen by the usage-0x00 collection, which has
     * only been seen on an Amkette mouse, so the brand follows the same evidence.
     * The product name only refines the model.
     */
    deviceBrand(): "Amkette";
    displayName(): string;
    isBluetooth(): boolean;
    isWireless(): boolean;
    /** Bluetooth shows its slot when the advertised name carries one. */
    private connectionDetail;
    getDpiOptions(): number[];
    /** Auto-sleep choices in seconds: whole minutes from 1 to 15. */
    getSleepOptions(): number[];
    getSupportedPollingRates(): number[];
    /** Effects the detected model offers; an unidentified mouse gets the basic set. */
    private lightingEffects;
    /** Reading feature report 0x05 makes the mouse emit an input report 0x04. */
    private requestTelemetry;
    private waitForTelemetry;
    /**
     * Ask for a status report and wait briefly for it, keeping the last one if
     * none comes. Right after `open()` the report it asked for is awaited instead
     * of asking again.
     */
    private refreshTelemetry;
    /**
     * The mouse only sends status when asked, so a write is judged against a
     * report requested after it. Returns the matching report, or null if none of
     * the polls matched.
     */
    private confirmByTelemetry;
    private enqueue;
    private nextSequence;
    /** Send one frame on report 0x06 and require the mouse to acknowledge it. */
    private sendFrame;
    /**
     * Send frames and, when `accept` is given, judge the write against fresh
     * status, all inside the command queue so another setter's frames cannot land
     * between the write and its confirmation. Throws when a report requested
     * after the write shows a value other than the one written; with no fresh
     * report, the write is judged by its acknowledgement alone.
     */
    private send;
    /**
     * `send` without the queue, for setters that read and update write-only state
     * inside their own queued transaction, so concurrent setters build on each
     * other's writes rather than on the state before either.
     */
    private transmit;
    /**
     * DPI values are encoded per sensor (50 or 100 counts per step), so a write
     * waits for the mouse to report which sensor it has rather than assume one.
     */
    private requireSensor;
    /** The vendor app seeds a table the first time, since the mouse never reports one. */
    private tableFor;
    /**
     * Opens the mouse and, until it has reported, waits for the report that names
     * its sensor, which DPI values depend on. Runs inside a queued transaction.
     */
    private awaitSensorReport;
    /** Runs inside a queued transaction. */
    private writeDpiTable;
    private activeStage;
    readStatus(): Promise<MouseStatus>;
    private buildStatus;
    setPollingRate(pollingRateHz: number): Promise<number>;
    setDpi(dpi: number): Promise<number>;
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    /** Runs inside a queued transaction. */
    private writeStageValue;
    /**
     * The mouse selects a stage only through a full table write, so this writes
     * the table OpenMouse shows (the vendor's defaults until something else has
     * been written this session) with the chosen stage active, as Amkette's own
     * configurator does on every stage click. Stages stored on the mouse by
     * another tool are replaced by the shown values.
     */
    setActiveDpiStage(stage: number): Promise<number>;
    setDpiStageCount(count: number): Promise<number>;
    setDpiStageColor(index: number, color: string): Promise<string>;
    setLiftOffDistance(level: LiftOffLevel): Promise<LiftOffLevel>;
    /** Auto sleep in seconds; the mouse stores whole minutes from 1 to 15. */
    setSleepTimeout(seconds: number): Promise<number>;
    private writeSensorOptions;
    setAngleSnapping(enabled: boolean): Promise<boolean>;
    setMotionSync(enabled: boolean): Promise<boolean>;
    setRippleControl(enabled: boolean): Promise<boolean>;
    setLighting(lighting: Pick<MouseLighting, "mode"> & Partial<Pick<MouseLighting, "speed" | "brightness">>): Promise<MouseLightingMode>;
    /**
     * `button` is the slot name from `buttonMappings`; `action` one of
     * `buttonOptions`. Every write carries all ten positions; positions not
     * changed in this session are written as the vendor app's default layout, as
     * the vendor app does, rather than 0xFF, whose meaning here is unknown.
     */
    setButtonMapping(button: string, action: string): Promise<string>;
}
export {};
//# sourceMappingURL=xs-hid.d.ts.map