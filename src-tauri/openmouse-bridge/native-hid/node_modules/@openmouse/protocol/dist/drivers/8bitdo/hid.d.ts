import type { MouseStatus } from "../mouse-types.ts";
type LiftOff = NonNullable<MouseStatus["liftOffDistance"]>;
/**
 * 8BitDo Retro R8 through its 2.4 GHz receiver (see `@openmouse/protocol/8bitdo`).
 * Reads link, active DPI, the DPI stage table, polling rate, lift-off, edition
 * and firmware versions. Writes the polling rate, the active stage, stage
 * values and lift-off with the vendor tool's frames, and reads every write
 * back before reporting it.
 */
export declare class EightBitDoHidClient {
    readonly device: HIDDevice;
    private queue;
    private settingsQueue;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    getDpiOptions(): number[];
    open(): Promise<void>;
    close(): Promise<void>;
    readStatus(): Promise<MouseStatus>;
    setPollingRate(pollingRateHz: number): Promise<number>;
    setLiftOffDistance(liftOffDistance: LiftOff): Promise<LiftOff>;
    /** Selects the active stage, 0-based over the enabled stages (as `dpiStages` lists them). */
    setActiveDpiStage(stage: number): Promise<number>;
    /** Sets one stage's DPI on both axes; the active DPI follows when it is that stage. */
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    /** Changes the DPI of the active stage. */
    setDpi(dpi: number): Promise<number>;
    /**
     * Runs one read-modify-write-verify setting change at a time. The setters
     * rewrite whole DPI tables, so two interleaved ones could undo each other;
     * `request` alone only keeps single reports apart.
     */
    private exclusive;
    private writeStageValue;
    private enabledSlots;
    private slotOf;
    /** A settings read that retries when the mouse does not answer. */
    private readMouseRetrying;
    private readTable;
    private readActive;
    private readPolling;
    /** Sends one write and requires the mouse's `01 06 <cmd> 14` confirmation. */
    private write;
    private readMouse;
    /**
     * Sends one report and resolves with the payload of the reply that matches
     * it, or null on a send failure or a timeout. The receiver's immediate
     * `21 06 <cmd>` acknowledgement is skipped like any other unrelated report:
     * the mouse's reply follows it a few ms later, or never when it is asleep.
     * Requests run one at a time so replies cannot be confused.
     */
    private request;
}
export {};
//# sourceMappingURL=hid.d.ts.map