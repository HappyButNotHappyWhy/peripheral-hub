import type { MouseStatus } from "../mouse-types.js";
/** Wired Venus MMO 04d9:fc55, on interface 2's vendor config collection only.
 * Owner-tested on Windows/Edge WebHID: status, button remaps (including Ctrl),
 * DPI stage values and polling 1000/500/125 Hz were exercised and read back.
 * Button/DPI F3 writes persisted across replug. Polling uses
 * F5(0)/F3/F1 02 08/F5(1); its replug persistence was not tested and effective
 * report rate was not measured. No LEDs, macros or profile switching.
 */
export declare class UtechsmartVenusHidClient {
    readonly device: HIDDevice;
    private queue;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    get supportedPollingRates(): number[];
    getDpiOptions(): number[];
    open(): Promise<void>;
    close(): Promise<void>;
    readStatus(): Promise<MouseStatus>;
    /** Sibling convention: return the snapped DPI, not a cached status. */
    setDpiStageValue(stage: number, dpi: number): Promise<number>;
    setPollingRate(hz: number): Promise<number>;
    setButtonMapping(button: string, action: string): Promise<void>;
    /** The public status decoder needs all five profiles. Read only known settings
     * ranges (no arbitrary gaps, LED/calibration memory, or trailing button slots).
     */
    private readMemory;
    private activeProfile;
    private readRange;
    private readBytes;
    private writeAndConfirm;
    private confirmWrites;
    private sendFrame;
    private run;
}
//# sourceMappingURL=hid.d.ts.map