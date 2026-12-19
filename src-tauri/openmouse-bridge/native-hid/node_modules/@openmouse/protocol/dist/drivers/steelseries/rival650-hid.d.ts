import type { MouseStatus } from "../mouse-types.js";
import { type Rival650ButtonAction, type Rival650ButtonName, type Rival650ButtonMappings } from "@openmouse/protocol/steelseries";
/**
 * SteelSeries Rival 650 Wireless WebHID control (`1038:172B` wired mode,
 * `1038:1726` 2.4 GHz wireless mode).
 *
 * DPI (two independent presets, `sensitivity1`/`sensitivity2` — this codec
 * exposes `setDpi` against preset 1 only, matching every other SteelSeries
 * family's single-`setDpi` surface), polling rate, lift-off distance,
 * and the sleep timer are write-only in this driver. The current button
 * mapping is read separately with 0x99. Unlike `SteelSeriesRival3WirelessHidClient`, this
 * device has **no firmware-query command** at all (`rival650.py` defines no
 * `firmware_version` block), so `readStatus` reports firmware as unknown
 * rather than probing for it. `battery_level` (`AA 01`) is readable and
 * doubles as this client's connectivity probe, same role it plays for the
 * Rival 3 Wireless. `readStatus` therefore has `valuesVerified: false`:
 * DPI, polling rate, and lift-off distance are the session's last-written
 * values (or rivalcfg's documented defaults before any write).
 *
 * The config channel is hidapi interface 0, per `rival650.py`'s
 * `"endpoint": 0` model entries (both PIDs); its WebHID collection shape has
 * not been captured yet, so the picker offers every interface and the wrong
 * ones fail the battery probe loudly.
 */
export declare class SteelSeriesRival650HidClient {
    readonly device: HIDDevice;
    private queue;
    private listenerAttached;
    private readonly inputWaiters;
    private lastWritten;
    private readonly onInputReport;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    get pollIntervalMs(): number;
    get supportedPollingRates(): number[];
    getDpiOptions(): number[];
    open(): Promise<void>;
    close(): Promise<void>;
    readStatus(): Promise<MouseStatus>;
    /** `15 01 <v>` — sensitivity preset 1. The device has no getter, so preset 2 is left untouched by this call. */
    setDpi(dpi: number): Promise<number>;
    setPollingRate(pollingRateHz: number): Promise<number>;
    /**
     * `20 01 <v>` — lift-off distance, 1–8 mm. Named distinctly from the
     * shared `setLiftOffDistance(lod: "Low" | "Medium" | "High")` surface
     * every other driver implements: the Rival 650's scale is a raw
     * millimeter range with no natural 3-way mapping onto that enum (see the
     * `readStatus` comment above), and giving it the same method name would
     * collapse `SupportedClient`'s intersected parameter type to `never` for
     * every driver, since TypeScript intersects the parameter types of a
     * union of function members. Not currently wired to any UI control.
     */
    setLiftOffDistanceMm(millimeters: number): Promise<number>;
    /** `2B 01 01 00 00 00 <v>` — idle minutes before sleep, 1–20. */
    setSleepTimer(minutes: number): Promise<void>;
    setButtonsMapping(mapping: Partial<Record<Rival650ButtonName, Rival650ButtonAction>>): Promise<void>;
    /** Writes a complete map, requests a save, and checks the immediate device report. */
    setVerifiedButtonsMapping(mapping: Rival650ButtonMappings): Promise<void>;
    /** Reads, merges and verifies an edit within the same queued operation. */
    updateVerifiedButtonsMapping(edit: (current: Rival650ButtonMappings) => Rival650ButtonMappings): Promise<void>;
    private writeVerifiedButtonReport;
    private writeAndSaveButtons;
    private readButtons;
    /**
     * `AA 01` — battery percentage and charging state. Doubles as the proof
     * that the granted interface is the config channel, same role it plays
     * for `SteelSeriesRival3WirelessHidClient`.
     */
    private probeBattery;
    private awaitResponse;
    private write;
    private delay;
    private run;
}
//# sourceMappingURL=rival650-hid.d.ts.map