/**
 * Pure ATK (A9 family) and VXE R1 (Beken) codecs, unit-tested without WebHID.
 *
 * ATK shares the Endgame Gear WE framing (see endgame-gear-we.ts): feature
 * command 0x08 reads an EEPROM address, 0x07 writes one, every frame and every
 * value/checksum pair sums to 0x55. Only the DPI stage encoding differs — ATK
 * packs a mode nibble per axis so newer sensors reach 42,000 DPI.
 *
 * VXE R1 SE/SE+ ("Wireless mouse -1k dongle", 0x373b:0x1085, Beken MCU) uses
 * the same framing and the same DPI/advanced registers as the A9 family, but
 * stores the polling rate in a live-settings row at 0x0070 keyed by a selector
 * byte. The mapping below comes from the OpenVXE tracker (BuSd777/OpenVXE),
 * the only reverse-engineering project that targets this exact receiver PID.
 */
export type AtkSensor = "PAW3950Ultra" | "PAW3950" | "PAW3950DM" | "PAW3395Ultra" | "PAW3395" | "PAW3395SE" | "PAW3315" | "PAW3311" | "PAW3320" | "CORE26K" | "PAW3955Master";
export type AtkDpiFamily = "ultra" | "step50" | "stepped" | "paw3395se" | "paw3955master";
export interface AtkSensorProfile {
    family: AtkDpiFamily;
    minDpi: number;
    maxDpi: number;
    /**
     * Per-axis DPI increments for the "stepped" family. Valid values are
     * minDpi + k*step (the vendor's origin-is-min model, e.g. PAW3315 at 200 +
     * k*100). Only the "stepped" family reads these.
     */
    xStep?: number;
    yStep?: number;
}
/** Limits and encoding families transcribed from ATK HUB 3.2.27. */
export declare const ATK_SENSORS: Record<AtkSensor, AtkSensorProfile>;
/**
 * Per-axis mode nibble: bits 2-3 extend the value byte, bit 1 selects the
 * 50-DPI step range above 10,000, bit 0 doubles the result above 30,000.
 */
export declare function atkEncodeDpiAxis(dpi: number): {
    byte: number;
    nibble: number;
};
export declare function atkDecodeDpiAxis(byte: number, nibble: number): number;
/** One DPI stage: [x, y, packed nibbles, checksum]. */
export declare function atkPackDpiStage(x: number, y: number): number[];
export declare function atkUnpackDpiStage(data: Uint8Array | readonly number[]): {
    x: number;
    y: number;
} | null;
/** Byte length of one DPI stage row for this sensor: 6 for PAW3955 Master, 4 otherwise. */
export declare function atkDpiStageLength(sensor: AtkSensor | null): number;
export declare function atkPackDpiStageForSensor(sensor: AtkSensor | null, x: number, y: number): number[] | null;
export declare function atkUnpackDpiStageForSensor(sensor: AtkSensor | null, data: Uint8Array | readonly number[]): {
    x: number;
    y: number;
} | null;
export declare function atkDpiOptionsForSensor(sensor: AtkSensor): number[];
/** Register holds tenths of a millimetre offset by 6 (code 1 = 0.7 mm). */
export declare function atkDecodeLiftOff(code: number): number | null;
export declare const ATK_LIFT_OFF_MIN_CODE = 1;
export declare const ATK_LIFT_OFF_MAX_CODE = 11;
export declare function atkEncodeLiftOff(millimetres: number): number;
/**
 * Address of the R1's live-settings row. It carries several settings as
 * [selector, value, 0x00, checksum], so a write must always include the
 * selector byte. Applying an entry over the row updates that setting live
 * without rewriting the persisted EEPROM.
 */
export declare const ATK_VXE_R1_SETTINGS_REGISTER = 112;
/** Selector for the angle-snapping flag (value 0x10 on, 0x00 off). */
export declare const ATK_VXE_R1_ANGLE_SELECTOR = 1;
/** Selector for the debounce entry (value is milliseconds, 1-20). */
export declare const ATK_VXE_R1_DEBOUNCE_SELECTOR = 2;
/** Selector for the lift-off level (value 1 low, 2 high). */
export declare const ATK_VXE_R1_LOD_SELECTOR = 3;
/** Selector for the 250/500/1000 Hz polling-rate entry. */
export declare const ATK_VXE_R1_POLLING_SELECTOR = 11;
/** Rates the R1 SE/SE+ offers on its stock 1K receiver. */
export declare const ATK_VXE_R1_POLLING_RATES: readonly number[];
/** Build the 4-byte live-settings row for a given selector/value pair. */
export declare function atkPackVxeR1LiveSetting(selector: number, value: number): number[];
/** Build the 4-byte live-settings polling row, or null for an unsupported rate. */
export declare function atkPackVxeR1PollingSetting(pollingRateHz: number): number[] | null;
/** Decode the value byte of an R1 polling row, or null if unrecognised. */
export declare function atkDecodeVxeR1PollingCode(code: number): number | null;
/** Command ids used by the COMPX configuration transport. */
export declare const ATK_COMPX_COMMAND: {
    readonly getWirelessMouseOnline: 3;
    readonly setWirelessDonglePair: 5;
    readonly getWirelessDonglePairResult: 6;
    readonly setMacroKey: 6;
    readonly restoreFactory: 9;
    readonly enterUsbUpgradeMode: 13;
    readonly getCurrentConfig: 14;
    readonly setCurrentConfig: 15;
    readonly dongleExitPair: 19;
    readonly getDongleVersion: 29;
    readonly reportMouseUpgradeError: 90;
    readonly reportMouseUpgradeStatus: 91;
};
/** The R1 HUB profile picker exposes four firmware-managed configuration banks. */
export declare const ATK_R1_PROFILE_COUNT = 4;
export declare function atkDecodeCurrentProfile(data: Uint8Array | readonly number[]): number | null;
/** Build SetCurrentConfig with the vendor's length byte and zero-based bank. */
export declare function atkBuildSetCurrentProfile(profile: number): Uint8Array;
/** Build SetWirelessDonglePair for one exact mouse model identity. */
export declare function atkBuildReceiverPairRequest(cid: number, mid: number): Uint8Array;
export declare const ATK_R1_BUTTONS: readonly [{
    readonly id: "left";
    readonly label: "Left button";
    readonly address: 96;
}, {
    readonly id: "right";
    readonly label: "Right button";
    readonly address: 100;
}, {
    readonly id: "middle";
    readonly label: "Middle button";
    readonly address: 104;
}, {
    readonly id: "back";
    readonly label: "Back button";
    readonly address: 108;
}, {
    readonly id: "forward";
    readonly label: "Forward button";
    readonly address: 112;
}, {
    readonly id: "bottom";
    readonly label: "Bottom button";
    readonly address: 116;
}];
export declare const ATK_R1_SHORTCUT_BASE = 256;
export declare const ATK_R1_SHORTCUT_SLOT_LENGTH = 32;
export declare const ATK_R1_MACRO_BASE = 768;
export declare const ATK_R1_MACRO_SLOT_LENGTH = 384;
export declare const ATK_R1_MACRO_SLOT_COUNT = 12;
/**
 * Action records one slot holds: a 31-byte header, a one-byte action count and
 * five bytes per action fit 70 records in 384 bytes.
 */
export declare const ATK_R1_MACRO_MAX_ACTIONS = 70;
/** AtkR1 button key index carried by SetMacroKey, matching ATK HUB. */
export declare const ATK_R1_MACRO_KEY_INDEX: {
    readonly left: 0;
    readonly right: 1;
    readonly middle: 2;
    readonly back: 3;
    readonly forward: 4;
    readonly bottom: 5;
};
export type AtkR1MacroKeyId = keyof typeof ATK_R1_MACRO_KEY_INDEX;
/** Macro start modes as the R1 button record's value2 byte encodes them. */
export declare const ATK_R1_MACRO_START_TYPES: {
    readonly stopImmediately: 254;
    readonly repeatUntilAnyKeyPress: 255;
    readonly repeatUntilTriggerPress: 253;
    readonly loopCount: 0;
};
export interface AtkR1MacroStepInput {
    kind: "key-down" | "key-up" | "mouse-down" | "mouse-up" | "wheel-up" | "wheel-down";
    /** HID usage for keyboard steps, or the button mask for mouse steps. */
    keyCode: number;
    holdTime: number;
}
/** Macro action record fields used by the R1's 384-byte macro slots. */
export declare const ATK_R1_MACRO_KEY_STATE: {
    readonly down: 128;
    readonly up: 64;
    readonly scroll: 0;
};
export declare const ATK_R1_MACRO_KEY_TYPE: {
    readonly generalKey: 1;
    readonly mouseKey: 4;
    readonly scroll: 6;
};
/** Mouse-button values carried by an R1 macro's MouseKey action records. */
export declare const ATK_R1_MACRO_MOUSE_BUTTON: {
    readonly left: 1;
    readonly right: 2;
    readonly middle: 4;
    readonly back: 8;
    readonly forward: 16;
};
/**
 * Pack one R1 macro into the vendor's 384-byte slot format: a fixed 31-byte
 * header, an action count, five-byte action records, and a final checksum.
 *
 * No steps is a valid slot: the count is zeroed and the checksum covers that
 * alone, which is the empty-macro state the vendor's own reset leaves behind.
 * The bytes of a previously programmed macro stay where they are — the EEPROM
 * command cannot put them back to `0xff` — but nothing can reach them.
 */
export declare function atkPackAtkR1MacroTable(steps: readonly AtkR1MacroStepInput[]): number[];
/**
 * Decode the action records stored in one R1 macro slot. The editor can
 * safely round-trip keyboard, mouse-button, and wheel actions; vendor-only
 * action types are rejected so an edit cannot silently replace them.
 *
 * Delays are returned exactly as stored. `atkPackAtkR1MacroTable` floors every
 * non-final delay at 20 ms, so a slot holding a shorter one reads back lower
 * than a save would write it.
 */
export declare function atkUnpackAtkR1MacroActions(actionCount: number, records: Uint8Array | readonly number[]): AtkR1MacroStepInput[];
/**
 * Raw nine-byte SetMacroKey payload for one macro step. The 16-byte frame
 * carries a button index, these nine bytes and a checksum, so the repeat count
 * has no field of its own: only the single-pass case is expressible.
 */
export declare function atkPackAtkR1MacroStep(input: AtkR1MacroStepInput, position: number, macroId: number, startType: number, runCount: number): number[];
/** Build the 16-byte SetMacroKey frame for one step of one button. */
export declare function atkBuildAtkR1MacroKey(keyIndex: number, step: readonly number[]): Uint8Array;
export type AtkR1ButtonId = (typeof ATK_R1_BUTTONS)[number]["id"];
/** Four-byte EEPROM button assignment: class, value 1, value 2, checksum. */
export interface AtkButtonAssignment {
    keyClass: number;
    value1: number;
    value2: number;
    checksum: number;
    checksumValid: boolean;
    label: string;
    raw: string;
}
export interface AtkButtonAction {
    id: string;
    label: string;
    keyClass: number;
    value1: number;
    value2: number;
}
/**
 * Standard R1 button actions transcribed from ATK HUB. Shortcuts and macros
 * deliberately remain unlisted until their slot payloads are hardware-verified.
 */
export declare const ATK_R1_BUTTON_ACTIONS: readonly AtkButtonAction[];
export declare function atkButtonAction(id: string): AtkButtonAction | null;
/** Find the standard action matching a decoded four-byte record. */
export declare function atkButtonActionId(keyClass: number, value1: number, value2: number): string | null;
/** Pack a four-byte assignment whose checksum makes the record sum to 0x55. */
export declare function atkPackButtonAssignment(action: AtkButtonAction): number[];
export declare const ATK_BUTTON_CLASS: {
    readonly disabled: 0;
    readonly mouse: 1;
    readonly dpi: 2;
    readonly horizontalScroll: 3;
    readonly firepower: 4;
    readonly shortcut: 5;
    readonly macro: 6;
    readonly reportRate: 7;
    readonly lighting: 8;
    readonly profile: 9;
    readonly dpiLock: 10;
    readonly wheel: 11;
};
/** Describe only action values whose meaning is present in the vendor enum. */
export declare function atkDescribeButtonAction(keyClass: number, value1: number, value2: number): string;
export declare function atkDecodeButtonAssignment(data: Uint8Array | readonly number[]): AtkButtonAssignment | null;
export interface AtkReceiverStatus {
    online: boolean;
    status: number;
    /** RF id in the firmware's rfId1/rfId2/rfId3 display order. */
    rfId: string;
}
export declare function atkDecodeReceiverStatus(data: Uint8Array | readonly number[]): AtkReceiverStatus | null;
export interface AtkPairingStatus {
    status: number;
    secondsRemaining: number;
}
export declare function atkDecodePairingStatus(data: Uint8Array | readonly number[]): AtkPairingStatus | null;
export declare const ATK_COMPX_FIRMWARE_PAYLOAD_OFFSET = 8192;
export declare const ATK_COMPX_FIRMWARE_HEADER_LENGTH = 720;
export interface AtkFirmwareEndpoint {
    vendorId: number;
    productId: number;
    path: string;
}
export interface AtkCompxFirmwareInfo {
    headerCrc: number;
    headerLength: number;
    firmwareLength: number;
    nextFileAddress: number;
    version: string;
    deviceType: number;
    cid: number;
    mid: number;
    fileId: string;
    icName: string;
    sensorName: string;
    productName: string;
    bootInput: AtkFirmwareEndpoint;
    bootOutput: AtkFirmwareEndpoint;
    normalInput: AtkFirmwareEndpoint;
    normalOutput: AtkFirmwareEndpoint;
    resetCommand: Uint8Array;
    prepareCommand: Uint8Array;
    downloadCommand: Uint8Array;
    payloadCrc: number;
    payloadCrcValid: boolean;
}
/** CRC-32 register state used by COMPX packages: init 0xffffffff, no final xor. */
export declare function atkCompxPayloadCrc(data: Uint8Array): number;
/** Parse and integrity-check the first firmware image in a COMPX package. */
export declare function atkParseCompxFirmware(data: Uint8Array): AtkCompxFirmwareInfo;
/** Sensor sampling-rate modes: 0 Basic, 1 Shard, 2 Shard MAX. */
/** EEPROM address of the 6-byte sensor-performance row. */
export declare const ATK_SENSOR_PERFORMANCE_REGISTER = 181;
/**
 * Stable marker bytes of the sensor-performance row on the F1 Ultimate 2.0.
 * Bytes 0-1 vary (`[0, 0x55]` in HUB-written rows, `[1, 0x54]` live) and carry
 * an unknown field, so decoding only trusts bytes 2-3 plus the mode pair.
 */
export declare const ATK_SENSOR_PERFORMANCE_MARKER: readonly number[];
/** Build the 6-byte sensor-performance row for a mode, or null when invalid. */
export declare function atkPackSensorMode(mode: number): number[] | null;
/** Decode the mode of a 6-byte sensor-performance row, or null when invalid. */
export declare function atkDecodeSensorMode(data: Uint8Array | readonly number[]): number | null;
/**
 * Scroll-wheel anti-mistouch lives in the system row at 0x0000, bytes 6-7.
 * Stored in 10 ms units; `[0, 0x55]` disables. HUB default on the F1 Ultimate
 * 2.0 is off; 100 ms and 500 ms were exercised on hardware.
 */
export declare const ATK_ANTI_MISTOUCH_OFFSET = 6;
export declare const ATK_ANTI_MISTOUCH_STEP_MS = 10;
export declare const ATK_ANTI_MISTOUCH_MAX_MS: number;
/** Build the value/checksum pair for an anti-mistouch time, or null. */
export declare function atkPackAntiMistouch(milliseconds: number): number[] | null;
/** Decode an anti-mistouch pair to milliseconds, or null when invalid. */
export declare function atkDecodeAntiMistouch(value: number, checksum: number): number | null;
/** Dongle LED effect command; modes are 0 off, 1 polling, 2 battery, 3 low battery. */
export declare const ATK_DONGLE_LIGHT_COMMAND = 20;
/** Build the 16-byte SetDongleLight frame for a mode, or null when invalid. */
export declare function atkBuildDongleLight(mode: number): Uint8Array | null;
//# sourceMappingURL=index.d.ts.map