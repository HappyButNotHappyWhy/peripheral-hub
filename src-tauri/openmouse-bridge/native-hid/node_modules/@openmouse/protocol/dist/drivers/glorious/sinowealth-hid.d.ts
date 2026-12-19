import type { MouseLighting, MouseStatus } from "../mouse-types.js";
/** What a read-only request for one of the other profiles' blocks gave back. */
export type GloriousSinowealthProfileProbe = "absent" | "same" | "differs";
/**
 * Original wired Glorious Model O / O- (`258a:0036`), Model D / D- (`258a:0033`)
 * and Model O Eternal (`3794:a000`), over the SinoWealth protocol described in
 * `@openmouse/protocol/glorious-sinowealth`.
 *
 * Settings are read from the mouse, changed in a copy, written back whole and
 * read back to confirm. Not exercised on hardware yet: the status says so.
 *
 * The debounce answer arrives on the short command report, which the firmware
 * may STALL when a browser asks for the interface's largest report; it is read
 * once and, when it cannot be read, debounce is left off rather than guessed.
 */
export declare class GloriousSinowealthHidClient {
    readonly pollIntervalMs = 0;
    readonly device: HIDDevice;
    private queue;
    /** Whether report-5 answers can be read here: null until the first try. */
    private shortAnswers;
    private dpiOptions;
    /**
     * Profiles 2 and 3's blocks (null: no such profile), fetched once per
     * connection. Every edit goes to profile 1 (0x11); a mouse running another
     * profile would store the edit and show no change, which is what this is
     * here to tell apart.
     */
    private otherBlocks;
    /** The comparison with profile 1 as of the latest status read. */
    private otherProfiles;
    private readonly configReportId;
    /** Declared byte length (report id included) of the settings report, when the descriptor says. */
    private readonly declaredLength;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    get supportedPollingRates(): number[];
    getSupportedPollingRates(): number[];
    /** The sensor's DPI choices, known once a status has been read; empty before that. */
    getDpiOptions(): number[];
    open(): Promise<void>;
    close(): Promise<void>;
    /**
     * Reads everything the mouse reports. A device that cannot be opened still
     * fails, but a settings read that fails gives an identity-only status with
     * controls off, so the connection stays up and the next refresh can retry.
     */
    readStatus(): Promise<MouseStatus>;
    private readFullStatus;
    /** Profiles 2 and 3 as probed on this connection; null before the first full status read. */
    getOtherProfiles(): ReadonlyMap<2 | 3, GloriousSinowealthProfileProbe> | null;
    private experimentalNote;
    /** Sets the `stage`-th enabled DPI stage (0-based) and returns the DPI written. */
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    /** Selects the active DPI stage (0-based among the enabled ones). */
    setActiveDpiStage(stage: number): Promise<number>;
    setPollingRate(hz: number): Promise<number>;
    /**
     * Selects an effect with the brightness, speed and colour requested for it,
     * as the panel shows them before Apply. A value left unset keeps what that
     * effect has stored, except a stored brightness or speed of 0, which would
     * leave the chosen effect dark or frozen.
     */
    setLighting(lighting: MouseLighting): Promise<void>;
    /** Sets the debounce time in milliseconds; refused when the mouse's current value cannot be read. */
    setDebounceTime(milliseconds: number): Promise<number>;
    getDebounceOptions(): number[];
    private storedParams;
    private lighting;
    private product;
    private unavailableStatus;
    /**
     * Reads, changes and writes the settings block, then reads it back and
     * compares everything after the header. Refused when the block's true size
     * cannot be established, since byte [3] of the write carries it.
     */
    private writeConfig;
    private readConfig;
    /**
     * Asks once per connection for profiles 2 and 3 (commands 0x21 / 0x31,
     * read-only, the requests libratbag makes on multi-profile SinoWealth mice),
     * then compares their settings with the current profile 1 on every call, so
     * an edit to profile 1 is reflected. Any failure or an answer for another
     * command counts as "absent"; nothing is written.
     */
    private probeOtherProfiles;
    private requestConfig;
    /** The debounce time, tried once: null when the answer cannot be read here. */
    private readDebounce;
    /** WebHID keeps or strips the report id depending on platform; normalise to "id first". */
    private receive;
    private run;
}
//# sourceMappingURL=sinowealth-hid.d.ts.map