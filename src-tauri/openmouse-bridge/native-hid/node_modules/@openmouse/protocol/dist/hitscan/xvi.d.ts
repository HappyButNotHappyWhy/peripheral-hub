/** Hit scan devices that speak the web protocol. `0x0300` is the shared dongle. */
export declare const HITSCAN_XVI_VENDOR_ID = 14192;
export interface HitscanXviProduct {
    model: "Hyperlight X" | "Hyperlight N" | null;
    transport: "wired" | "receiver";
}
export declare const HITSCAN_XVI_PRODUCTS: ReadonlyMap<number, HitscanXviProduct>;
export declare const HITSCAN_XVI_REPORT_ID = 0;
export declare const HITSCAN_XVI_PACKET_LENGTH = 64;
/** Mouse device id used in request byte 2 (`sdk.wiredMouseDeviceID`). */
export declare const HITSCAN_XVI_DEVICE_ID = 2;
/** The dongle answers its own firmware query with device id 0. */
export declare const HITSCAN_XVI_DONGLE_DEVICE_ID = 0;
export declare const HITSCAN_XVI_STATUS_OK = 161;
export declare const HITSCAN_XVI_STATUS_ASLEEP = 2;
export declare const HITSCAN_XVI_NOTIFICATION_REPORT_ID = 4;
export declare const HITSCAN_XVI_MAX_PROFILES = 10;
export declare const HITSCAN_XVI_MAX_DPI_STAGES = 4;
/** The vendor reads and writes six RGB slots even on four-stage mice. */
export declare const HITSCAN_XVI_MAX_DPI_COLORS = 6;
export declare const HITSCAN_XVI_DPI_MIN = 50;
export declare const HITSCAN_XVI_DPI_MAX = 30000;
export declare const HITSCAN_XVI_DPI_STEP = 50;
export declare const HITSCAN_XVI_MAX_MACROS = 20;
export declare const HITSCAN_XVI_MAX_MACRO_BYTES = 4096;
export declare const HITSCAN_XVI_TIMING_MAX_MS = 50;
export declare const HITSCAN_XVI_ANGLE_LIMIT = 30;
/** `RATE_IDS` in hitscan-device.js. 16 is also read back as 1 kHz. */
export declare const HITSCAN_XVI_POLLING_CODES: ReadonlyMap<number, number>;
/** The app's polling picker offers these on both the cable and the receiver. */
export declare const HITSCAN_XVI_POLLING_RATES: readonly number[];
export declare const HITSCAN_XVI_LIFT_OFF_MILLIMETRES: readonly number[];
/** Auto-sleep picker in the web app, seconds. 0/0xff00/0xffff read as "never". */
export declare const HITSCAN_XVI_SLEEP_OPTIONS: readonly number[];
export declare const HITSCAN_XVI_SLEEP_NEVER = 65535;
/** Request classes (`request[4]`). */
export declare const HITSCAN_XVI_CLASS: {
    readonly config: 0;
    readonly sensor: 1;
    readonly color: 2;
    readonly button: 3;
    readonly macro: 4;
};
/** Command bytes (`request[5]`). A value may repeat across classes. */
export declare const HITSCAN_XVI_COMMAND: {
    readonly profileSet: 5;
    readonly profileGet: 133;
    readonly profileList: 134;
    readonly profileNameSet: 14;
    readonly profileNameGet: 142;
    readonly resetProfile: 13;
    readonly firmware: 129;
    readonly battery: 131;
    readonly signal: 167;
    readonly devicePid: 139;
    readonly pollingSet: 0;
    readonly pollingGet: 128;
    readonly sleepSet: 7;
    readonly sleepGet: 135;
    readonly liftOffSet: 8;
    readonly liftOffGet: 136;
    readonly dpiStagesSet: 1;
    readonly dpiStagesGet: 129;
    readonly dpiStageSet: 2;
    readonly dpiStageGet: 130;
    readonly dpiMax: 140;
    readonly colorsSet: 1;
    readonly colorsGet: 129;
    readonly splitDpiSet: 13;
    readonly splitDpiGet: 141;
    readonly angleSet: 20;
    readonly angleGet: 148;
    readonly motionSyncSet: 9;
    readonly motionSyncGet: 137;
    readonly hyperModeSet: 11;
    readonly hyperModeGet: 139;
    readonly trackingModeSet: 19;
    readonly trackingModeGet: 147;
    readonly spdtSet: 3;
    readonly spdtGet: 131;
    readonly scrollHighPerformanceSet: 25;
    readonly scrollHighPerformanceGet: 153;
    readonly timingsSet: 8;
    readonly timingsGet: 136;
    readonly buttonSet: 0;
    readonly buttonGet: 128;
    readonly macroAllocate: 1;
    readonly macroSize: 129;
    readonly macroDataSet: 3;
    readonly macroDataGet: 131;
    readonly macroNameSet: 6;
    readonly macroNameGet: 134;
    readonly macroList: 133;
    readonly macroDelete: 2;
};
type Bytes = Uint8Array | readonly number[];
/** `[0, 0, device, length, class, command, data...]`, zero padded to 64 bytes. */
export declare function hitscanXviFrame(length: number, commandClass: number, command: number, data?: Bytes, deviceId?: number): Uint8Array<ArrayBuffer>;
/** Drops a platform-prepended report-id byte so reply[0] is the status. */
export declare function hitscanXviNormalize(reply: Bytes): Uint8Array<ArrayBuffer>;
/**
 * Normalizes and validates a reply against the request's class and command.
 * Returns null for stale, malformed or mismatched replies; the caller decides
 * whether an `0x02` status means "asleep".
 */
export declare function hitscanXviReply(reply: Bytes, request?: Bytes): Uint8Array<ArrayBuffer> | null;
/** Valid `0xa1` reply for `class`/`command`, or null. */
export declare function hitscanXviDecode(reply: Bytes, commandClass: number, command: number): Uint8Array<ArrayBuffer> | null;
/** Signed angle byte to degrees. */
export declare function hitscanXviDecodeAngleByte(value: number): number;
export declare function hitscanXviEncodeAngle(degrees: number): number;
/** Lift-off distance: fractional millimetres use `value | 0x80` with tenths. */
export declare function hitscanXviEncodeLiftOff(millimetres: number): number;
export declare function hitscanXviDecodeLiftOffByte(value: number): number | null;
export declare function hitscanXviEncodePollingRate(hz: number): number;
/** `16` is the receiver's alternate 1 kHz code, exactly as the vendor app maps it. */
export declare function hitscanXviDecodePollingRateCode(code: number): number | null;
export declare function hitscanXviFirmwareRequest(deviceId?: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviBatteryRequest(): Uint8Array<ArrayBuffer>;
export declare function hitscanXviSignalRequest(): Uint8Array<ArrayBuffer>;
/** Device id 1 and a trailing `2`: the vendor's `GetDevicePID` constructor. */
export declare function hitscanXviDevicePidRequest(): Uint8Array<ArrayBuffer>;
export declare function hitscanXviProfileListRequest(): Uint8Array<ArrayBuffer>;
export declare function hitscanXviProfileGetRequest(): Uint8Array<ArrayBuffer>;
export declare function hitscanXviProfileSetRequest(profileId: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviProfileNameGetRequest(profileId: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviProfileNameSetRequest(profileId: number, nameBytes: Bytes): Uint8Array<ArrayBuffer>;
export declare function hitscanXviResetProfileRequest(profileId: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviPollingRateGetRequest(profileId: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviPollingRateSetRequest(profileId: number, hz: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviSleepGetRequest(profileId: number): Uint8Array<ArrayBuffer>;
/** `seconds === null` writes the "never" sentinel. */
export declare function hitscanXviSleepSetRequest(profileId: number, seconds: number | null): Uint8Array<ArrayBuffer>;
export declare function hitscanXviLiftOffGetRequest(profileId: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviLiftOffSetRequest(profileId: number, millimetres: number): Uint8Array<ArrayBuffer>;
export interface HitscanXviDpiStage {
    x: number;
    y: number;
}
export declare function hitscanXviDpiStagesGetRequest(profileId: number, capacity?: number): Uint8Array<ArrayBuffer>;
/** `[2, 26, 1, 1, profile, count, x/y pairs...]`; the length byte stays 26. */
export declare function hitscanXviDpiStagesSetRequest(profileId: number, stages: readonly HitscanXviDpiStage[]): Uint8Array<ArrayBuffer>;
export declare function hitscanXviActiveStageGetRequest(profileId: number): Uint8Array<ArrayBuffer>;
/** `stage` is 1-based, matching the firmware. */
export declare function hitscanXviActiveStageSetRequest(profileId: number, stage: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviDpiMaxRequest(): Uint8Array<ArrayBuffer>;
export declare function hitscanXviDpiColorsGetRequest(profileId: number): Uint8Array<ArrayBuffer>;
/** `rgb` is 18 bytes: six RGB triplets, one per stage slot. */
export declare function hitscanXviDpiColorsSetRequest(profileId: number, rgb: Bytes): Uint8Array<ArrayBuffer>;
export declare function hitscanXviSplitDpiGetRequest(profileId: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviSplitDpiSetRequest(profileId: number, enabled: boolean): Uint8Array<ArrayBuffer>;
export declare function hitscanXviAngleGetRequest(profileId: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviAngleSetRequest(profileId: number, degrees: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviFlagGetRequest(profileId: number, command: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviFlagSetRequest(profileId: number, command: number, enabled: boolean): Uint8Array<ArrayBuffer>;
export declare function hitscanXviSpdtGetRequest(profileId: number): Uint8Array<ArrayBuffer>;
/** The vendor SDK duplicates one flag; Hitscan's own adapter writes both. */
export declare function hitscanXviSpdtSetRequest(profileId: number, left: boolean, right: boolean): Uint8Array<ArrayBuffer>;
export declare function hitscanXviScrollHighPerformanceGetRequest(profileId: number): Uint8Array<ArrayBuffer>;
/** `timeoutMs` is the vendor UI's 300 ms constant. */
export declare function hitscanXviScrollHighPerformanceSetRequest(profileId: number, enabled: boolean, timeoutMs?: number): Uint8Array<ArrayBuffer>;
export interface HitscanXviClickTimings {
    beforePress: number;
    beforeRelease: number;
    afterPress: number;
    afterRelease: number;
}
export declare function hitscanXviTimingsGetRequest(profileId: number): Uint8Array<ArrayBuffer>;
/** Five payload bytes: four timings plus the vendor's trailing `3`. */
export declare function hitscanXviTimingsSetRequest(profileId: number, timings: HitscanXviClickTimings): Uint8Array<ArrayBuffer>;
/** Physical button record ids: Left, Right, Middle, Forward, Back, DPI. */
export declare const HITSCAN_XVI_BUTTON_IDS: readonly number[];
export declare const HITSCAN_XVI_BUTTON_NAMES: readonly string[];
export declare function hitscanXviButtonGetRequest(profileId: number, buttonId: number, length?: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviButtonSetRequest(profileId: number, buttonId: number, functionId: number, data: Bytes): Uint8Array<ArrayBuffer>;
export declare function hitscanXviMacroListRequest(capacity?: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviMacroSizeRequest(macroId: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviMacroAllocateRequest(macroId: number, size: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviMacroDataSetRequest(macroId: number, offset: number, data: Bytes): Uint8Array<ArrayBuffer>;
export declare function hitscanXviMacroDataRequest(macroId: number, offset: number, length: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviMacroNameRequest(macroId: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviMacroNameSetRequest(macroId: number, nameBytes: Bytes): Uint8Array<ArrayBuffer>;
export declare function hitscanXviMacroDeleteRequest(macroId: number): Uint8Array<ArrayBuffer>;
export declare function hitscanXviDecodeFirmware(reply: Bytes): string | null;
/** Payload byte 0 is the charging flag, byte 1 the percentage. */
export declare function hitscanXviDecodeBattery(reply: Bytes): {
    percent: number;
    charging: boolean;
} | null;
/** Supplier levels are 1 = strong, 2 = medium, 3 = weak, 0 = unavailable. */
export declare function hitscanXviDecodeSignal(reply: Bytes): {
    level: 0 | 1 | 2 | 3;
    rssi: number;
} | null;
/** PID at payload[4..5], VID at payload[2..3]. */
export declare function hitscanXviDecodeDevicePid(reply: Bytes): number | null;
export declare function hitscanXviDecodeProfileCount(reply: Bytes): number | null;
export declare function hitscanXviDecodeProfileId(reply: Bytes): number | null;
/** Payload[0] is the profile echo, payload[1] the name length, then GBK bytes. */
export declare function hitscanXviDecodeProfileName(reply: Bytes): {
    id: number;
    name: string | null;
} | null;
export declare function hitscanXviDecodePollingRate(reply: Bytes): number | null;
export declare function hitscanXviDecodeSleep(reply: Bytes): number | null;
export declare function hitscanXviDecodeLiftOff(reply: Bytes): number | null;
/**
 * Payload[1] is the stage count, then four bytes per stage from payload[2].
 * The vendor reads and writes X and Y independently.
 */
export declare function hitscanXviDecodeDpiStages(reply: Bytes): {
    stages: HitscanXviDpiStage[];
} | null;
export declare function hitscanXviDecodeActiveStage(reply: Bytes): number | null;
export declare function hitscanXviDecodeDpiColors(reply: Bytes): string[] | null;
export declare function hitscanXviDecodeSplitDpi(reply: Bytes): boolean | null;
export declare function hitscanXviDecodeAngle(reply: Bytes): number | null;
export declare function hitscanXviDecodeFlag(reply: Bytes, command: number): boolean | null;
export declare function hitscanXviDecodeSpdt(reply: Bytes): {
    left: boolean;
    right: boolean;
} | null;
export declare function hitscanXviDecodeScrollHighPerformance(reply: Bytes): boolean | null;
export declare function hitscanXviDecodeTimings(reply: Bytes): HitscanXviClickTimings | null;
/** Payload: `[profile, button, 0, function, length, data...]`. */
export declare function hitscanXviDecodeButton(reply: Bytes): {
    profileId: number;
    buttonId: number;
    functionId: number;
    data: number[];
} | null;
/** Payload[0..1] is the returned count, payload[4..] the ids. */
export declare function hitscanXviDecodeMacroIds(reply: Bytes): number[] | null;
/** Payload[2..5] is a big-endian 32-bit byte count. */
export declare function hitscanXviDecodeMacroSize(reply: Bytes): number | null;
/** Payload: `[macro, length, GBK bytes...]`. */
export declare function hitscanXviDecodeMacroName(reply: Bytes): {
    id: number;
    bytes: number[];
} | null;
/** Validates the echoed id, offset and length before returning chunk bytes. */
export declare function hitscanXviDecodeMacroData(reply: Bytes, macroId: number, offset: number, length: number): number[] | null;
export type HitscanXviNotification = {
    type: "signal";
    level: 0 | 1 | 2 | 3;
    rssi: number;
} | {
    type: "sleep";
} | {
    type: "wake";
} | {
    type: "battery";
    percent: number;
    charging: boolean;
} | {
    type: "profile";
} | {
    type: "dpi";
    stage: number;
    x: number;
    y: number;
} | {
    type: "liftOff";
    millimetres: number;
} | {
    type: "polling";
    hz: number;
} | {
    type: "unknown";
    bytes: number[];
};
/**
 * Input report 4 carries unsolicited state changes. WebHID strips the report id
 * on some platforms, so a leading `4` followed by a known type is dropped too.
 */
export declare function hitscanXviDecodeNotification(bytes: Bytes): HitscanXviNotification | null;
export {};
//# sourceMappingURL=xvi.d.ts.map