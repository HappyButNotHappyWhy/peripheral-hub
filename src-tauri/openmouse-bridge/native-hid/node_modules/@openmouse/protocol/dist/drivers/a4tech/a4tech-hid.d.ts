import type { MouseStatus } from "../mouse-types.ts";
/** Write a full 64-byte feature frame, starting with the report id. */
declare function frame(...fields: number[]): Uint8Array;
/**
 * A4Tech Bloody configuration client, report 7 on the `ff32` vendor
 * collection.
 *
 * Everything the mouse reports travels as a feature report; the one exception
 * is the `07 01` status report, which arrives as an input report after a
 * `0x06` request and is what the active sensitivity and rate are read from.
 *
 * Verified on an R36 Ultra (`09da:fa38`, family 0x0438, firmware 0x15): the
 * device identifies itself, the active preset and rate are read back, and DPI
 * and polling-rate writes take effect and are confirmed by the status report.
 * Battery and lighting have no confirmed command on this firmware, so the
 * status carries neither.
 */
export declare class A4techHidClient {
    readonly device: HIDDevice;
    private queue;
    private latestStatus;
    /** Last status the mouse answered with, used to re-enter the settings channel. */
    private lastKnownStatus;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    /**
     * The status report describes the mouse only right after it was asked: a
     * second read of the cached handle comes back all zeros once the mouse
     * idles. A background poll would therefore replace real settings with blank
     * ones, so this client never polls and the panel re-reads on its own.
     */
    get pollIntervalMs(): number;
    getDpiOptions(): number[];
    getSupportedPollingRates(): number[];
    open(): Promise<void>;
    close(): Promise<void>;
    startNotifications(): Promise<boolean>;
    /** CPI the vendor slider shows for a status report: the middle of the code's bucket. */
    private reportedCpi;
    /** Last `07 01` status report seen, or null before one arrives. */
    getRawStatusReport(): Uint8Array | null;
    readStatus(): Promise<MouseStatus>;
    /**
     * Select the preset that carries `dpi` on the current level count, then read
     * the mouse back and return the CPI it reports.
     */
    setDpi(dpi: number): Promise<number>;
    setPollingRate(rate: number): Promise<number>;
    /**
     * Keep the newest `07 01` status report. WebHID strips the report id from
     * `data`, but a synthetic or platform edge may keep it, so accept both
     * layouts instead of assuming one.
     */
    private onInputReport;
    /** The identity reply, refusing any family other than the verified R36 Ultra one. */
    private verifiedInfo;
    private serialize;
    private run;
    private write;
    /**
     * Send one opcode and return the reply with its report id restored.
     *
     * WebHID hands back the payload without the report id, while the codec
     * parsers take a full frame; this reconciles the two so a parser sees the
     * same bytes the hardware put on the wire.
     */
    private exchange;
    /**
     * Turn status reporting on, ask for one status report and read what the
     * mouse pushed, then turn reporting off again. The answer arrives as an
     * input report, which is why the feature reply after `0x06` stays empty.
     */
    private requestStatus;
    /**
     * Ask for the status, and if the mouse answers with a stream of raw packets
     * instead of a settings report, put it back into the settings channel.
     *
     * Measured on an R36 Ultra: after the vendor utility or a session on the
     * USB cable the input report carries unrelated bytes (the settings fields
     * look like `84 2f 00 0d 0c ..`), and a single sensitivity write returns it
     * to the documented layout. The write repeats the values the caller already
     * had, so a recovery never changes a setting.
     */
    private requestStatusWithRecovery;
}
/** Frame helper for tests; production code always starts with the report id. */
export { frame as a4techFrame };
//# sourceMappingURL=a4tech-hid.d.ts.map