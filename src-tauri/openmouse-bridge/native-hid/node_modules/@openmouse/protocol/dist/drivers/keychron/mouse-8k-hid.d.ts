import type { KeychronDynamicDpi, MouseLighting, MouseStatus } from "../mouse-types.ts";
type LiftOff = NonNullable<MouseStatus["liftOffDistance"]>;
/**
 * Keychron Launcher's "8k" mouse protocol on the 0xffc1 collection (63-byte
 * 0xb3/0xb4 reads, 20-byte 0xb5/0xb6 writes), which the M6 and most other
 * Keychron mice speak. Not the VIA raw-HID protocol the Nape Pro speaks.
 * Decoded from Launcher (main.be11320b2a72b61b.js, webpack module 20706);
 * the M6 (firmware 1.0.3, USB and Link-KM) confirmed every field it reads and
 * every write except angle tuning, buttons, lighting and the flagged paths.
 *
 * Status report (0x06) layout:
 *   [1]      active onboard profile, zero-based; [50] profile count
 *   [2..4]   per connection (USB, 2.4 GHz, Bluetooth): DPI stage in the low
 *            nibble, polling gear in the high nibble
 *   [5..14]  five DPI slots, little-endian 16-bit
 *   [15]     bits 0-1 lift-off code, bit 2 ripple control, bit 3 angle
 *            snapping, bit 4 motion sync, bit 6 reversed scroll
 *   [16]     DPI stages in use (1-5); unused tail slots keep stale values
 *   [17]     debounce in ms; [18] sleep timeout in minutes
 *   [19]     battery percent, bit 7 = charging
 *   [26] [53] [60]  feature flags before protocol 6 (from 6, 0x02 bytes 11-13 and 15)
 *   [40..41] DPI ceiling; [42] DPI step (when flagged)
 *   [43..48] polling gears as indexes into POLLING_RATES; [49] gears in use
 *   [52]     bit 0 20K FPS; [55] sensor angle, signed
 *   [61]     lift-off level in the low nibble, level count in the high nibble
 * Settings writes are acknowledged with [0xe4, code, command]; code 0 is
 * success and 7 means the command is not supported on this connection.
 * The 0x40 write packet is the DPI part of this layout shifted one byte down
 * (stage at [1..3], slots at [4..13], stage count at [14]).
 */
export declare class Keychron8kHidClient {
    readonly device: HIDDevice;
    private openedListener;
    private identity;
    private model;
    /** Floor, ceiling and step from the last status report, for getDpiOptions(). */
    private dpiLimits;
    private responseWaiter;
    private readonly onInputReport;
    constructor(device: HIDDevice);
    private receiverControls;
    setKeychronReceiverButton(value: {
        button: string;
        action: string;
    }): Promise<void>;
    setKeychronReceiverLighting(value: MouseLighting): Promise<MouseLighting>;
    /** Launcher treats any Keychron device with this collection as an "8k" mouse, so this does too. */
    static isSupported(device: HIDDevice): boolean;
    open(): Promise<void>;
    close(): Promise<void>;
    getDpiOptions(): number[];
    getSleepOptions(): number[];
    getDebounceOptions(): number[];
    readonly canDisableSleep = false;
    /** Falls back to the name alone when the mouse does not answer, e.g. asleep behind its receiver. */
    readStatus(): Promise<MouseStatus>;
    private depthTimer;
    private depthListeners;
    private magneticWrite;
    private heEditTail;
    /** Launcher polls 0x65 every 50 ms only while its travel view is visible. */
    onButtonDepth(listener: (left: number, right: number) => void): () => void;
    private readHeRecords;
    private readMagneticStatus;
    private editHe;
    private performHeEdit;
    setMagneticTriggerPoint(button: 0 | 1, point: number): Promise<number>;
    setMagneticRapidTrigger(button: 0 | 1, enabled: boolean, level: number): Promise<{
        enabled: boolean;
        level: number;
    }>;
    setMagneticSwitchTypes(types: readonly ["magnetic" | "optical", "magnetic" | "optical"]): Promise<void>;
    setScrollDirection(direction: NonNullable<MouseStatus["scrollDirection"]>): Promise<string>;
    private readPairingShortcut;
    setKeychronPairingShortcut(value: {
        mask: number;
        holdTime: number;
    }): Promise<void>;
    private readDynamicDpi;
    setKeychronDynamicDpi(value: KeychronDynamicDpi): Promise<void>;
    resetKeychronMouse(): Promise<void>;
    setDpi(dpi: number): Promise<number>;
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    setActiveDpiStage(stage: number): Promise<number>;
    setDpiStageCount(count: number): Promise<number>;
    /**
     * Picks the gear that already holds the rate. Firmware that flags editable
     * gears gets the rate written into the active gear instead, when the model
     * offers it.
     */
    setPollingRate(rateHz: number): Promise<number>;
    setLiftOffDistance(lod: LiftOff): Promise<LiftOff>;
    /** Lift-off on models with more than three heights; the code is the level Launcher's config lists. */
    setLiftOffScale(code: number): Promise<number>;
    setMotionSync(enabled: boolean): Promise<boolean>;
    setAngleSnapping(enabled: boolean): Promise<boolean>;
    setRippleControl(enabled: boolean): Promise<boolean>;
    /** Launcher's "20K FPS" switch, on firmware that flags it. */
    setPerformanceMode(enabled: boolean): Promise<boolean>;
    setAngleTuning(degrees: number): Promise<number>;
    setDebounceTime(debounceMs: number): Promise<number>;
    setSleepTimeout(seconds: number): Promise<number>;
    /** Switch the onboard profile (1-based, as the panel numbers them). */
    setProfile(profile: number): Promise<number>;
    /** 0x52 on the 63-byte report: [1] button index, [3] type, then the type's data. */
    setButtonMapping(button: string, action: string): Promise<void>;
    setLighting(lighting: MouseLighting): Promise<MouseLighting>;
    private get label();
    private writeSensorFlag;
    /**
     * The 0x42 packet carries every sensor option at once, so resend the
     * current state with the requested change applied. Lift-off goes in the
     * code or the level byte, whichever the firmware uses, with the other one
     * 0 the way Launcher sends it.
     */
    private writeSensor;
    private writeLiftOff;
    /**
     * The 2-bit codes, or on firmware that flags lift-off levels the level byte,
     * which Launcher fills from the same config list sorted by index and cut to
     * the count the mouse reports.
     */
    private liftOffChoices;
    /** The model's rates when the gears can be rewritten, otherwise the rates the gears hold. */
    private supportedRates;
    private connectionDetail;
    private unreachableStatus;
    private requireDpi;
    private requireStage;
    /** The model's floor, and the mouse's own ceiling and step when it flags them. */
    private modelDpiLimits;
    private readSettings;
    /**
     * Firmware string (0x04 on 0xb3) and connection mode (0x02 on 0xb5) never
     * change while connected, so they are read once. Either failing leaves the
     * mouse usable: the mode falls back to what the product ID implies.
     */
    private readIdentity;
    /**
     * The model table row: by USB product ID, then by the ID in the 0x02
     * answer, then, behind a receiver, by the connected mouse in its 0x03 list.
     */
    private readModel;
    private parseStatus;
    /** Stages from the status report, or from 0x49 on firmware that keeps X and Y apart. */
    private readDpi;
    /**
     * 0x40, or 0x48 when X and Y are kept apart. The panel edits one axis, so
     * a changed stage gets X = Y; the other stages keep their pairs.
     */
    private writeDpi;
    /** The gear set of this connection: the status table, or 0x4b's USB and 2.4 GHz sets. */
    private readPolling;
    /** 0x41 carries this connection's gears; 0x4a carries both sets. */
    private pollingPacket;
    private readButtons;
    /** 0x62 answers [0x62, index, 0, type, data...]. */
    private readButton;
    /** 0x23 answers on 0x21: mode, brightness, speed, then RGB. */
    private readLight;
    private queryStatus;
    private querySettings;
    private writeSettings;
    private queryTail;
    private queryPending;
    protected sendWithoutReply(reportId: number, packet: Uint8Array): Promise<void>;
    protected query(reportId: number, length: number, payload: number[], match: (bytes: Uint8Array) => boolean): Promise<Uint8Array>;
    private executeQuery;
}
export {};
//# sourceMappingURL=mouse-8k-hid.d.ts.map