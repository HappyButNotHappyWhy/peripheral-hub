import type { MouseLighting, MouseStatus } from "../mouse-types.js";
import type { XiaomiBinding, XiaomiMacroEvent } from "@openmouse/protocol/xiaomi";
export declare class XiaomiHidClient {
    readonly device: HIDDevice;
    private queue;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    private get definition();
    private get label();
    open(): Promise<void>;
    close(): Promise<void>;
    getDpiOptions(): number[];
    getSupportedPollingRates(): number[];
    private run;
    /**
     * Strips the leading report-ID byte from the hidraw request, leaving the
     * data bytes WebHID's `sendReport` expects.
     */
    private payload;
    /**
     * Sends a write command. The firmware does not answer writes (the reference
     * app never reads after them), so the caller must read back to verify.
     */
    private write;
    /** Sends `request` and resolves with the first reply echoing its header and command byte. */
    private exchange;
    private readLightingZones;
    private lightingStatus;
    readLighting(): Promise<MouseLighting[]>;
    setLighting(lighting: MouseLighting): Promise<MouseLighting>;
    readStatus(): Promise<MouseStatus>;
    setDpi(dpi: number): Promise<number>;
    setPollingRate(rate: number): Promise<number>;
    /** Reads the current binding (key combo or macro) of a button. */
    readBinding(button: number): Promise<XiaomiBinding>;
    /**
     * Binds a button to a key combo. `combo` is one of `XIAOMI_KEY_COMBOS`
     * (e.g. `CUSTOM_KEY_COMBO`); `modifiers` and `key` are only meaningful for
     * the custom-key combo.
     */
    setBinding(button: number, combo: number, modifiers?: number, key?: number): Promise<void>;
    /**
     * Maps a button (by display name) to one of the preset actions in
     * `buttonOptions`. Custom combos and macros are not selectable here: they
     * appear in `buttonMappings` and are overwritten when a preset is chosen.
     */
    setButtonMapping(button: string, actionLabel: string): Promise<void>;
    /**
     * Reads the macro bound to a button. Throws if the button is not bound to a
     * macro. The macro body lives on the 64-byte macro channel (report ID 0x57),
     * read in chunks of up to 14 events.
     */
    readMacro(button: number): Promise<XiaomiMacroEvent[]>;
    /**
     * Writes a macro to a button. `mode` must be `MACROS_NO_DELAY` or
     * `MACROS_WITH_DELAY`. The binding is written on the control channel first,
     * then the macro body is streamed in 64-byte packets on the macro channel.
     */
    setMacro(button: number, mode: number, events: readonly XiaomiMacroEvent[]): Promise<void>;
}
//# sourceMappingURL=hid.d.ts.map