/**
 * SteelSeries Rival 650 Wireless configuration protocol — pure encode/decode helpers.
 *
 * Reconstructed from public open-source implementations, not vendor software:
 *
 * - rivalcfg `rivalcfg/devices/rival650.py` — the primary source for every
 *   command byte, product id, and default here. Read in full for this
 *   cluster; not assumed from any sibling SteelSeries device file.
 * - rivalcfg `rivalcfg/handlers/range.py` — `sensitivity1`/`sensitivity2`:
 *   linear range-to-range mapping. `input_range` `[100, 12000, 100]` against
 *   `output_range` `[0x00, 0x77, 1]` — 120 steps each side, so the wire byte
 *   is simply `(dpi - 100) / 100`, `range_length_byte` defaulting to 1 (not
 *   set in the profile).
 * - rivalcfg `rivalcfg/handlers/range_choice.py` — `lift_off_distance`: a
 *   *scalar* range-choice (unlike `./rival3-wireless.ts`'s per-preset DPI
 *   table use of the *multi*-DPI handler), `input_range` `[1, 8, 1]` matched
 *   exactly (every step has its own `output_choices` entry, so no rounding
 *   is exercised in practice) against a two-byte little-endian output value
 *   (`range_length_byte: 2` — the output values themselves, e.g. `0x7874`,
 *   are already 16-bit quantities, not indices).
 * - rivalcfg `rivalcfg/handlers/range.py` again — `sleep_timer`: `input_range`
 *   `[1, 20, 1]` (minutes) against `output_range` `[0x003C, 0x04B0, 60]`
 *   (seconds, `range_length_byte: 2`) — 60 and 1200 are `1*60` and `20*60`,
 *   so the wire value is simply `minutes * 60` seconds, little-endian 2
 *   bytes.
 * - rivalcfg `rivalcfg/handlers/buttons/buttons.py` — the fixed-width button
 *   field layout, 7 buttons, `button_field_length: 5`. Button 7 has
 *   `"id": 0x00` in the source (colliding with `button_disable`'s `0x00`) and
 *   defaults to the `dpi` special action — like `./aerox5-wireless.ts`'s
 *   `scrollUp`/`scrollDown`, this means Button 7 is a valid remap *source*
 *   (it has an `offset`) but not a valid remap *target* (writing its `id`
 *   into another button's field would be indistinguishable from disabling
 *   that button), so `RivalSixFiftyButtonAction`'s `"button"` variant
 *   excludes it.
 * - rivalcfg's `usbhid.py` / `mouse.py` framing — unnumbered HID output
 *   reports on the vendor configuration interface (`"endpoint": 0` for both
 *   models, unlike `./rival3-wireless.ts`/`./aerox5-wireless.ts`'s
 *   `endpoint: 3`).
 *
 * ## Why this is a separate protocol family from every other SteelSeries device here
 *
 * `rival650.py` shares no command byte with `./rival3.ts`, `./aerox3.ts`,
 * `./rival3-wireless.ts`, `./aerox5.ts`, or `./aerox5-wireless.ts`:
 * sensitivity `0x15 0x01`/`0x15 0x02` (two separate single-value commands,
 * not a shared multi-preset table like Rival 3 Wireless's `0x20` or Aerox 5
 * Wireless's `0x2D`), polling `0x17` with `{125:0x04, 250:0x03, 500:0x02,
 * 1000:0x01}` (Rival 3 Wireless also uses command byte `0x17` but a
 * *different* value mapping — do not conflate the two), lift-off distance
 * `0x20 0x01` (a setting neither Rival 3 Wireless nor Aerox 5 Wireless
 * expose), buttons `0x19` (byte-identical to Rival 3 Wireless's buttons
 * command, but a different field layout: 7 buttons here vs. 6 there), sleep
 * timer `0x2B 0x01 0x01 0x00 0x00 0x00` (a 6-byte prefix, longer than any
 * sibling's), battery `0xAA 0x01` (**byte-identical** to
 * `./rival3-wireless.ts`'s battery command and response shape — see below),
 * save `0x09` (one byte, same as Rival 3 Wireless's, different from Rival 3
 * Gen 1's two-byte `0x09 0x00`). No firmware-query command is defined in
 * `rival650.py` at all (unlike Rival 3 Wireless's `0x90 0x00`), so this
 * family has no firmware probe.
 *
 * Product ids: `1038:172B` (wired/USB-cabled mode) and `1038:1726` (2.4 GHz
 * wireless mode), both `"endpoint": 0`. Neither collides with any PID
 * claimed by the Rival 3 / Aerox 3 / Rival 3 Wireless / Aerox 5 / Aerox 5
 * Wireless families already registered in `./devices.ts`. Unlike
 * `./aerox5-wireless.ts`, `rival650.py` uses the **same** command bytes for
 * both PIDs — there is no `_patch_command`-style wireless-flag transform to
 * model here.
 *
 * No corroborating libratbag or OpenRGB source for this exact device/PID was
 * available in this environment (no local libratbag checkout, and OpenRGB's
 * SteelSeries controller files were not reachable this pass) — every command
 * byte above is sourced from rivalcfg alone. This should be treated as a
 * single-source reconstruction until corroborated or hardware-verified.
 *
 * ## Battery / charging read — byte-identical shape to Rival 3 Wireless
 *
 * `rival650.py`'s top-level `battery_level` block is byte-for-byte the same
 * shape as `./rival3-wireless.ts`'s: command `0xAA 0x01`, 3-byte input-report
 * reply, `level = int(data[0])`, `is_charging = bool(data[2])`, `data[1]`
 * unused by either lambda. This module defines its own
 * `steelseriesRival650BatteryQuery` / `steelseriesRival650DecodeBattery`
 * rather than importing Rival 3 Wireless's, so each family's codec stays
 * self-contained (matching `./aerox5-wireless.ts`'s precedent of not sharing
 * command/decode functions across families even when bytes happen to match).
 *
 * Rivalcfg documents writes for DPI, polling rate, lift-off distance and
 * the sleep timer. The button read command was identified in the Rival 650
 * 1.26-B313 firmware command table and verified on 1038:172B and 1038:1726.
 * The save command (`0x09`) requests persistence. After a wireless reconnect,
 * the mouse may use its default button actions while reporting the previous map.
 * The other configuration commands are described as documented by Rivalcfg.
 */
export declare const RIVAL650_REPORT_ID = 0;
/** Command prefixes; length varies by command, matching rivalcfg exactly. */
export declare const RIVAL650_COMMAND: {
    readonly sensitivity1: readonly [21, 1];
    readonly sensitivity2: readonly [21, 2];
    readonly pollingRate: readonly [23];
    readonly liftOffDistance: readonly [32, 1];
    readonly buttonsMapping: readonly [25];
    readonly readButtonsMapping: readonly [153];
    readonly sleepTimer: readonly [43, 1, 1, 0, 0, 0];
    /** `AA 01` — battery percentage + charging state, 3-byte input-report reply. */
    readonly batteryLevel: readonly [170, 1];
    /** One byte, same as Rival 3 Wireless's, unlike Rival 3 Gen 1's two-byte `09 00`. */
    readonly save: readonly [9];
};
export declare const RIVAL650_POLLING_RATES: readonly [125, 250, 500, 1000];
export declare const RIVAL650_DPI_MIN = 100;
export declare const RIVAL650_DPI_MAX = 12000;
export declare const RIVAL650_DPI_STEP = 100;
export declare const RIVAL650_BATTERY_RESPONSE_LENGTH = 3;
export declare const RIVAL650_LIFT_OFF_DISTANCE_MIN = 1;
export declare const RIVAL650_LIFT_OFF_DISTANCE_MAX = 8;
export declare const RIVAL650_SLEEP_TIMER_MIN_MINUTES = 1;
export declare const RIVAL650_SLEEP_TIMER_MAX_MINUTES = 20;
export declare class Rival650ProtocolError extends Error {
}
/** DPI values expressible by the linear `range` table, ascending: 100, 200, …, 12000. */
export declare function steelseriesRival650DpiOptions(): number[];
/** `15 01 <v>` — sensitivity preset 1, `v = (dpi - 100) / 100` per rivalcfg's `range` table. */
export declare function steelseriesRival650EncodeSensitivity1(dpi: number): Uint8Array;
/** `15 02 <v>` — sensitivity preset 2, same encoding as preset 1. */
export declare function steelseriesRival650EncodeSensitivity2(dpi: number): Uint8Array;
/** `17 <v>` with 1000→0x01, 500→0x02, 250→0x03, 125→0x04 (different mapping than Rival 3 Wireless's same-byte command). */
export declare function steelseriesRival650EncodePollingRate(pollingRateHz: number): Uint8Array;
/** `20 01 <v_lo> <v_hi>` — lift-off distance 1–8 mm, exact per-step output value, little-endian 2 bytes. */
export declare function steelseriesRival650EncodeLiftOffDistance(millimeters: number): Uint8Array;
/** `2B 01 01 00 00 00 <v_lo> <v_hi>` — idle minutes before sleep, encoded as `minutes * 60` seconds, little-endian 2 bytes. */
export declare function steelseriesRival650EncodeSleepTimer(minutes: number): Uint8Array;
/** `09` — request that the mouse save the current settings. */
export declare function steelseriesRival650SaveCommand(): Uint8Array;
/** `AA 01` — the device answers with a three-byte input report. */
export declare function steelseriesRival650BatteryQuery(): Uint8Array;
export interface Rival650Battery {
    /** Battery percentage, `data[0]` verbatim (rivalcfg does not clamp it). */
    level: number;
    /** `bool(data[2])` in rivalcfg — `data[1]` is not used by either lambda. */
    isCharging: boolean;
}
/**
 * Decode the three-byte battery response: `data[0]` is the percentage
 * (rivalcfg's `level` lambda, `int(data[0])`), `data[2]` is charging state
 * (rivalcfg's `is_charging` lambda, `bool(data[2])`). `data[1]` is present in
 * the response but unused by either rivalcfg lambda. Byte-identical shape to
 * `./rival3-wireless.ts`'s battery decode.
 */
export declare function steelseriesRival650DecodeBattery(payload: Uint8Array): Rival650Battery;
/** `buttons_mapping.buttons` from `rival650.py`, id + byte offset into the packet. */
export declare const RIVAL650_BUTTONS: {
    readonly button1: {
        readonly id: 1;
        readonly offset: 0;
    };
    readonly button2: {
        readonly id: 2;
        readonly offset: 5;
    };
    readonly button3: {
        readonly id: 3;
        readonly offset: 10;
    };
    readonly button4: {
        readonly id: 4;
        readonly offset: 15;
    };
    readonly button5: {
        readonly id: 5;
        readonly offset: 20;
    };
    readonly button6: {
        readonly id: 6;
        readonly offset: 25;
    };
    /**
     * `"id": 0x00` in the source — collides with `button_disable`, so this
     * button cannot be a valid remap *target* (see module doc comment). It
     * still has its own `offset` and defaults to the `dpi` special action.
     */
    readonly button7: {
        readonly id: 0;
        readonly offset: 30;
    };
};
export type Rival650ButtonName = keyof typeof RIVAL650_BUTTONS;
/**
 * One button's target. `button7`'s `id` (`0x00`) collides with `disabled`,
 * so — like `./aerox5-wireless.ts`'s `scrollUp`/`scrollDown` — it is a valid
 * remap *source* (it has an `offset` and can be assigned any action) but
 * excluded from `"button"` as a remap *target*.
 */
export type Rival650ButtonAction = {
    type: "button";
    target: Exclude<Rival650ButtonName, "button7">;
} | {
    type: "disabled";
} | {
    type: "dpiSwitch";
} | {
    type: "scrollUp";
} | {
    type: "scrollDown";
} | {
    type: "keyboard";
    code: number;
} | {
    type: "multimedia";
    code: number;
} | {
    type: "raw";
    bytes: readonly number[];
};
export type Rival650ButtonMappings = Record<Rival650ButtonName, Rival650ButtonAction>;
/** Operation 0x19 with the firmware's read bit set. */
export declare function steelseriesRival650ButtonsQuery(): Uint8Array;
/** Seven five-byte fields, starting at byte zero of the padded HID input report. */
export declare function steelseriesRival650DecodeButtonsMapping(payload: Uint8Array): Rival650ButtonMappings | undefined;
/**
 * `19` + one 35-byte (`7 buttons × 5-byte field length`) packet, zero-filled
 * except where a mapping is given. Unmapped buttons are left as all-zero
 * fields (rivalcfg instead fills in per-button defaults; this codec leaves
 * that policy to the caller — pass every button explicitly for parity with
 * rivalcfg's default profile).
 */
export declare function steelseriesRival650EncodeButtonsMapping(mapping: Partial<Record<Rival650ButtonName, Rival650ButtonAction>>): Uint8Array;
//# sourceMappingURL=rival650.d.ts.map