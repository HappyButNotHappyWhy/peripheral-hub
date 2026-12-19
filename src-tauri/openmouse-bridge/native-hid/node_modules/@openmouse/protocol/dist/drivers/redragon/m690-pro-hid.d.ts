import type { MouseLighting, MouseStatus } from "../mouse-types.js";
/**
 * Redragon M690 PRO (`258a:002e` cable, `258a:002f` 2.4 GHz receiver) WebHID
 * control.
 *
 * SinoWealth framing (see `m690-pro.ts` in `@openmouse/protocol/redragon`):
 * a command on feature report 5 selects what feature report 8 answers.
 * Settings and buttons are each one block that is read, changed, and written
 * back whole, in the vendor app's order (settings, then buttons with its `a5`
 * trailer), then read back and compared. The cable and the receiver keep
 * separate settings banks; each PID reads and writes its own, as the vendor
 * app does.
 *
 * Through the receiver, the dongle answers reads even while the mouse is off
 * (with the last values it holds), so link state comes from command 0x80 and
 * writes are refused while the mouse is reported unreachable, as the vendor
 * app does.
 *
 * Short answers (identify `0x01`, link `0x80`, battery `0x90`) come back on
 * the 7-byte feature report 5, and the firmware STALLs that read unless it
 * asks for exactly 8 bytes. Chrome asks for the device's largest feature
 * report (520 bytes) on every read (captured over the cable), so in a browser
 * those answers can be unreadable. The mouse is therefore identified from its
 * settings block, and link and battery are read when the transport allows it
 * and otherwise reported as unknown.
 *
 * The receiver's ids are shared across SiNoWealth designs. The Cosmic Byte
 * Kilonova 3335IC's dongle presents the same collections and answers the same
 * framing with its own footprints: byte 9 of its settings block is 0x11 (the
 * M690 PRO's is 0x13) and identify answers "2315" ("2945"). Its bank layout
 * differs from the M690 PRO's where decoding matters, so it
 * gets its own codec: identity, link, battery, DPI stages and polling rate are
 * read, and only the DPI stages, active stage and polling rate are written
 * (one receiver, docs/kilonova-3335ic.md; the Kilonova's cable id is not
 * known).
 */
export declare class RedragonM690ProHidClient {
    readonly device: HIDDevice;
    private queue;
    private identified;
    /** True once the settings block proves a Kilonova 3335IC rather than an M690 PRO. */
    private kilonova;
    /** Whether report-5 answers can be read here: null until the first try. */
    private shortAnswers;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    get supportedPollingRates(): number[];
    getDpiOptions(): number[];
    open(): Promise<void>;
    close(): Promise<void>;
    /**
     * Reads everything the mouse can report. A device that cannot be opened
     * still fails, but a settings read that fails (or a settings block that is
     * not the M690 PRO's) gives an identity-only status with controls off, so
     * the connection stays up and the next refresh can try again.
     */
    readStatus(): Promise<MouseStatus>;
    private readFullStatus;
    /**
     * The Kilonova 3335IC's status: identity, battery, link, and read-only DPI.
     * Its settings bank uses the same SiNoWealth framing as the M690 PRO but a
     * different interior layout (byte 9 = 0x11 vs 0x13, identify "2315" vs
     * "2945"). The DPI stage table is decoded as read-only data; writes are
     * still refused because the full bank layout is not understood.
     */
    private kilonovaStatus;
    private kilonovaUnavailableStatus;
    /** Snaps to the nearest vendor DPI value, writes it, and returns that value. */
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    /** Selects the active DPI stage (0-based), as the mouse's DPI buttons do. */
    setActiveDpiStage(stage: number): Promise<number>;
    setPollingRate(hz: number): Promise<number>;
    /**
     * Sets one stage's indicator colour (`#rrggbb`, 0-based stage), the
     * contract of OpenMouse's `applyDpiStageColor`. OpenMouse currently calls it
     * only when applying a saved game profile: the stage editor's per-stage
     * colour picker was dropped in openmouse 0fc6ae1 ("unified stage-based DPI
     * editor"), and works again unchanged if that picker returns.
     */
    setDpiStageColor(stage: number, color: string): Promise<void>;
    /**
     * Selects an effect and writes the brightness, speed and colour requested
     * for it, as the panel shows them before Apply. A value left unset keeps
     * what that effect has stored, except a stored brightness of 0, which would
     * leave the chosen effect dark. Off is Steady at brightness 0, which keeps
     * the colour.
     */
    setLighting(lighting: MouseLighting): Promise<void>;
    /**
     * Assigns an action from `buttonOptions` to one of the eight buttons.
     * Refuses to take away the last left click, which would leave the mouse
     * unable to click.
     */
    setButtonMapping(button: string, action: string): Promise<void>;
    private lighting;
    private product;
    /**
     * Opens the device and, once per connection, checks that its settings block
     * is a bank-framing device it knows before anything is written
     * (`258a:002f` is a generic SinoWealth receiver id): the M690 PRO itself,
     * or a sibling such as the Kilonova 3335IC, which narrows this client to
     * reads. Returns the settings block it read for that, or null once the
     * device is known.
     */
    private prepare;
    private identify;
    private unavailableStatus;
    /** Receiver link state, or null when report-5 answers cannot be read here. */
    private readLink;
    private ensureLinked;
    private readConfig;
    private readButtons;
    /**
     * Writes the settings block. The codec is picked inside the queued write,
     * after the device is identified: `change` for the M690 PRO,
     * `changeKilonova` for a Kilonova 3335IC (refused when absent).
     */
    private writeConfig;
    private writeButtons;
    /**
     * The vendor app's write: settings block, then button block with its
     * trailer, both rewritten whole even when only one changed. Both are read
     * back and must match before the change is reported as done.
     */
    private writeBlocks;
    private sendBlock;
    /**
     * A short command answered on report 5, tried once: null when the answer
     * cannot be read. After a first failure on a transport that never answered,
     * later calls skip the doomed request (each one costs the mouse a STALL).
     */
    private shortCommand;
    private readBlock;
    /**
     * Sends a block read command on report 5 and collects the block from
     * `reportId`, re-sending the command if the block cannot be read yet or is
     * not the one asked for. Only read commands go through here.
     */
    private request;
    /** WebHID keeps or strips the report id depending on platform; normalise to "id first". */
    private receive;
    private run;
}
//# sourceMappingURL=m690-pro-hid.d.ts.map