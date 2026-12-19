import type { MouseStatus } from "../mouse-types.ts";
/**
 * Which command path this WebHID device offers: the full config collection,
 * the 8-byte report on the mouse interface, or neither.
 */
export declare function thermaltakeChannel(device: HIDDevice): "config" | "short" | null;
/**
 * Tt eSPORTS Iris Optical RGB and its Hatsune Miku Edition (see
 * `@openmouse/protocol/thermaltake`). Settings live in five onboard profiles;
 * every change rewrites the active profile whole, keeping the bytes it does
 * not touch (lighting, buttons, name), and is read back before it counts.
 *
 * Two paths, like the Rapoo driver:
 * - with the LED-page config collection (OpenMouse Bridge, which reaches it
 *   natively) everything works;
 * - in Chrome on Windows that collection holds only constant items, has no
 *   caps and is dropped (docs/thermaltake-iris-testing.md), so the driver
 *   falls back to the 8-byte report on the mouse interface: firmware, the
 *   active profile and switching between the five profiles.
 * The keyboard interface alone offers neither and reports identity only.
 *
 * Bridge's rebuilt descriptor lists the config collection without the reports
 * it carries, so that shape is probed rather than trusted before the first
 * read or write: one active-profile read decides. A Bridge that refuses
 * undeclared feature reports ("… is not declared by this interface") makes the
 * client fall back as if the collection were absent; any other failure is
 * reported and the probe runs again next time.
 */
export declare class ThermaltakeHidClient {
    readonly device: HIDDevice;
    private queue;
    private firmware;
    /** The rebuilt config collection's probe outcome; "pending" until one read settles it. */
    private rebuiltConfig;
    private rebuiltProbe;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    private get channel();
    /** True while a rebuilt config collection is in use or still to be probed. */
    private get probingRebuiltConfig();
    /**
     * Settles a pending rebuilt config collection with one active-profile read.
     * Only Bridge's refusal of an undeclared report marks it refused; other
     * errors propagate and leave the probe pending.
     */
    private settleRebuiltConfig;
    private probeRebuiltConfig;
    displayName(): string;
    getDpiOptions(): number[];
    getSupportedPollingRates(): number[];
    getDebounceOptions(): number[];
    open(): Promise<void>;
    close(): Promise<void>;
    readStatus(): Promise<MouseStatus>;
    private readConfigStatus;
    setPollingRate(pollingRateHz: number): Promise<number>;
    /** Changes the active stage's value. */
    setDpi(dpi: number): Promise<number>;
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    setActiveDpiStage(stage: number): Promise<number>;
    /** New stages take the value already stored in that slot of the four-stage table. */
    setDpiStageCount(count: number): Promise<number>;
    setAngleSnapping(enabled: boolean): Promise<boolean>;
    setDebounceTime(milliseconds: number): Promise<number>;
    private readShortStatus;
    private firmwareLabel;
    /** One-based, as the profile selector counts. Works on either channel. */
    setProfile(profile: number): Promise<number>;
    /**
     * Reads the active profile fresh, applies the patch, writes the whole block
     * back the way the vendor tool does, then reads it again and fails unless
     * every byte matches.
     */
    private patchActiveProfile;
    private readFirmwareNow;
    private readActiveProfileNow;
    private readProfileNow;
    private command;
    private receiveCommandReply;
    private receive;
    private run;
}
//# sourceMappingURL=hid.d.ts.map