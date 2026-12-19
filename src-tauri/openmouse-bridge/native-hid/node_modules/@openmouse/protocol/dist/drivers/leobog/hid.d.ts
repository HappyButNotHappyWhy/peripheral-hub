import type { MouseStatus } from "../mouse-types.ts";
import { type LeobogGm3Macro, type LeobogGm3MacroStep } from "@openmouse/protocol/leobog";
/**
 * LEOBOG GM3 telemetry and settings.
 *
 * Every report-9 exchange is either a short read or a read-modify-write of
 * the 400-byte onboard block: the vendor application itself reads `44 00`,
 * edits one field and writes the whole block back with `04 00`, so this class
 * does the same and reads the block back to confirm what the mouse kept.
 *
 * Reads work while the mouse sleeps (the receiver answers the battery query
 * from its last reading), but the block commands time out in that state — the
 * vendor app shows its "press a button on the mouse" page for the same
 * reason. `readStatus` therefore falls back to battery plus a note, and every
 * setter fails loudly rather than pretending to have written anything.
 */
export declare class LeobogGm3HidClient {
    readonly device: HIDDevice;
    /**
     * Poll often enough to reflect a DPI stage changed by the mouse's own button
     * while asking the device half as often. A slow reply reaches the whole
     * browser rather than just this page, so the number of asks matters more
     * than the gap between them.
     */
    readonly pollIntervalMs = 2000;
    private queue;
    /** Last decoded block, so status polls do not re-read 400 bytes every time. */
    private configCache;
    /** Wall clock before which another block read attempt is pointless. */
    private configRetryAfter;
    /** Wall clock before which the next poll may not touch the device at all. */
    private pollRetryAfter;
    /** Set when a deadline race won and left WebHID's receive outstanding. */
    private abandonedReceive;
    /** The last poll's answer, replayed while the device is left alone. */
    private lastStatus;
    /**
     * How the last full poll read the device. A replay rebuilds the notice from
     * these, so a note about a sleeping mouse or a failed refresh survives the
     * value refresh a settings write applies to the cache.
     */
    private lastStatusFlags;
    /**
     * Operations waiting behind the one in flight. A poll consults it before
     * each optional query, so a user's write does not spend the whole poll
     * waiting for a value the block could answer.
     */
    private queuedOperations;
    /**
     * The device answers no read for the button table, so the client keeps its
     * own copy, seeded from the factory bindings. Every write sends the whole
     * table, which is why the untouched slots come from here.
     *
     * That seed is also the risk: the copy starts at the factory bindings, so the
     * first write replaces any binding the user made in the vendor application
     * and there is no read to check against. Anything richer than a whole-table
     * write would have to come from the vendor application's own profile file.
     */
    private buttonTable;
    private buttonTableKnown;
    /**
     * Macro contents cannot be read. Uploads remain unavailable until slot
     * addressing is verified, so these entries carry no claimed device state.
     */
    private macros;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    /** Every value the block can encode: 100-24000 in 100 DPI steps. */
    getDpiOptions(): number[];
    getDebounceOptions(): readonly number[];
    getSupportedPollingRates(): number[];
    /**
     * Auto-sleep steps OpenMouse offers, in seconds. 0 is "never", which is what
     * the vendor's off switch writes to the block; the rest are the idle times
     * its slider covers (1, 2, 3, 5, 10, 15 and 20 minutes).
     */
    getSleepOptions(): number[];
    /** Actions the shared button card offers, in catalog order. */
    getButtonOptions(): string[];
    /**
     * The client's copy of the assignments. The GM3 has no read command for the
     * table, so this starts at the factory bindings and then tracks whatever
     * this client wrote — the same trade-off the M2-NEX macro editor makes.
     */
    getButtonMappings(): Record<string, string>;
    /** The factory bindings, so the remapper can offer a restore-defaults. */
    getDefaultButtonMappings(): Record<string, string>;
    private labelsForTable;
    /**
     * Remaps one slot by rewriting the whole 80-byte table. There is nothing to
     * read back, so the write either lands or it does not; the local copy is
     * updated only after the frame was handed to the device.
     */
    setButtonMapping(button: string, actionLabel: string, options?: {
        overwriteUnknownBindings?: boolean;
    }): Promise<void>;
    /** Fire-and-forget: `01 00` is answered with the previous reply buffer. */
    private writeButtonTable;
    /**
     * Rewrites the whole table with the factory bindings, the one reset the
     * vendor application exposes that we have measured. `01 00` is answered with
     * the previous reply buffer, so there is no read-back to confirm against and
     * the local copy simply follows the write, as it does elsewhere here.
     */
    resetButtonMappings(): Promise<void>;
    /** Macro slots in wire order; null marks an empty slot. */
    getMacros(): Array<LeobogGm3Macro | null>;
    /** Slot addressing for the captured write-only macro record is unverified. */
    setMacro(slot: number, _name: string, _steps: readonly LeobogGm3MacroStep[]): Promise<void>;
    open(): Promise<void>;
    close(): Promise<void>;
    readStatus(): Promise<MouseStatus>;
    /** Writes one DPI stage's value and confirms the mouse kept it. */
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    /**
     * The plain DPI control: the vendor application's DPI slider edits the
     * *selected* stage's value and leaves the selection alone, so this writes
     * whichever stage is active in the block the write is based on. Resolving it
     * there rather than from an earlier read means a stage the mouse switched to
     * in between cannot be missed. The GM3 hides this control, so it is the
     * stage-value path that reaches it today.
     */
    setDpi(dpi: number): Promise<number>;
    private writeStageValue;
    setActiveDpiStage(stage: number): Promise<number>;
    setDpiStageCount(count: number): Promise<number>;
    setPollingRate(hz: number): Promise<number>;
    setDebounceTime(ms: number): Promise<number>;
    /** Auto-sleep idle time in seconds; 0 turns it off. */
    setSleepTimeout(seconds: number): Promise<number>;
    private ui;
    private product;
    /**
     * The link query answers from the receiver even while the mouse sleeps, so
     * it never throws: an unanswered frame is reported as an unknown link.
     */
    private readLink;
    /**
     * Settings for a status poll: a cached block while it is fresh, a bounded
     * read when it is not, and no attempt at all while backing off from a
     * device that just failed to answer.
     *
     * A user's write is already queued by the time this runs, so the poll leaves
     * the block alone and reuses what it has: the next poll refreshes it.
     */
    private settingsForStatus;
    /** Cancels a stuck feature-report receive by reopening the HID handle. */
    private resetDevice;
    /** Reads the 400-byte block; throws when the mouse does not answer. */
    private readOnboard;
    private writeOnboard;
    /**
     * Read-modify-write with a read-back check. `verify` decides whether the
     * mouse kept the change; anything else raises the supplied message so the
     * UI can surface it instead of showing a value the mouse never accepted.
     *
     * `message` may be a thunk when the caller only learns what it was writing
     * from the transform.
     *
     * The full-block write must wait at least 60 ms after the final read reply
     * (we use the measured 80 ms gap). A DPI-button press during that gap can be
     * overwritten, including during polling-rate edits. Re-reading restarts the
     * required gap, so it cannot close this race. No single-field write or lock
     * is verified; retain the hardware-tested write until one is captured.
     */
    private apply;
    /**
     * The battery query, or null when the mouse does not answer it. Over the
     * cable it never does, and a failed query must not lose the settings that
     * came back from the block, so this never throws.
     */
    private tryBattery;
    /** Sends one request and returns the feature report that came back. */
    private exchange;
    private run;
    /** True when another operation is already queued behind the current one. */
    private operationQueuedBehind;
}
//# sourceMappingURL=hid.d.ts.map