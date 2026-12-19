import type { MouseLighting, MouseStatus } from "../mouse-types.js";
declare const LIFT_OFF_LEVELS: readonly ["Low", "Medium", "High"];
type LiftOff = (typeof LIFT_OFF_LEVELS)[number];
/**
 * Redragon Holtek mice (K1NG 1K M724 `04d9:fc7a`, Predator M612 `04d9:fc61`,
 * M901 Perdition `04d9:fc5e`) over WebHID.
 *
 * They keep their settings in one flat memory on the `0xFFA0:0x01`
 * collection (see `@openmouse/protocol/redragon`): every value shown is
 * read from the mouse with `F2`, and every write runs inside the vendor
 * bracket, is followed by the commit block, and is read back before it is
 * reported as done. DPI stages, polling, buttons, and (on the M724)
 * lighting live per onboard profile, so they follow the active profile.
 * The M901 model leaves buttons and lighting unset because its physical
 * button order and effect names are not verified yet; the shared client
 * then omits them from the status.
 */
export declare class RedragonHidClient {
    readonly device: HIDDevice;
    private readonly model;
    private queue;
    /** Throws for a PID without a model descriptor; `isSupported` filters those out first. */
    constructor(device: HIDDevice);
    /** Holtek VID, a catalogued PID, and the config collection (the mouse and keyboard interfaces lack it). */
    static isSupported(device: HIDDevice): boolean;
    get supportedPollingRates(): number[];
    getDpiOptions(): number[];
    open(): Promise<void>;
    close(): Promise<void>;
    readStatus(): Promise<MouseStatus>;
    /**
     * Rewrites one stage slot of the active profile, keeping its enabled byte,
     * then reads it back. Returns the DPI label the mouse now holds, which
     * can differ from the request by the slider's step.
     */
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    /** Selects the active DPI stage of the active profile, as the DPI button does. */
    setActiveDpiStage(stage: number): Promise<number>;
    /** Rewrites the active profile's polling code, keeping the byte after it. */
    setPollingRate(hz: number): Promise<number>;
    /**
     * Switches the onboard profile (1-5) as RDCfg's MODE menu does: the profile
     * byte outside any bracket, `F1 02 01`, then the commit block. Without the
     * block the M724 stores the byte but keeps the old profile running.
     */
    setProfile(profile: number): Promise<void>;
    /**
     * Assigns an action from `buttonOptions` to one button of the active
     * profile. Refuses to take away the profile's last left click, which would
     * leave the mouse unable to click.
     */
    setButtonMapping(button: string, action: string): Promise<void>;
    /** Sets the lift-off height (M724 only): Low, Medium, or High. */
    setLiftOffDistance(value: LiftOff): Promise<LiftOff>;
    /**
     * Writes the lighting. On the M612 that is the global effect selector and
     * that effect's parameter block, where a colour, speed, or brightness equal
     * to what the current effect shows is treated as unchanged, so switching
     * effects keeps the target effect's own stored values. On the M724 it is
     * the active profile's single block.
     */
    setLighting(lighting: MouseLighting): Promise<void>;
    /** Names every button of `profile` with its decoded action, from one ranged read. */
    private readButtonMappings;
    /** M724: the profile's block; brightness is hidden when the effect is Off. */
    private readProfileLighting;
    /** M612: the global effect bit and that effect's parameter block (none for Off). */
    private readEffectLighting;
    /** Null on models without lift-off, or for a level byte outside 0-2. */
    private readLiftOff;
    /** Reads any length in transfers of at most 8 bytes. */
    private readRange;
    /** Active profile, its stage table and active stage, and its polling rate; rejects values the firmware never holds. */
    private readSettings;
    /** The active profile index 0-4, rejecting anything else. */
    private readActiveProfile;
    private readBytes;
    /** One write inside the vendor bracket + commit block, then a read-back. */
    private writeAndConfirm;
    /** Reads `data.length` bytes back and throws unless they match. */
    private confirm;
    private sendFrame;
    /** The bracket is always closed: a session left open hangs the interface. */
    private writeSession;
    private run;
}
/** @deprecated `RedragonHidClient` serves the M612 too; the model follows the PID. */
export declare class RedragonM612HidClient extends RedragonHidClient {
}
export {};
//# sourceMappingURL=hid.d.ts.map