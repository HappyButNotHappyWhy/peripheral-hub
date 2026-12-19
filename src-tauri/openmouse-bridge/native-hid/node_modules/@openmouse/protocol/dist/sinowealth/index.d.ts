/**
 * SiNoWealth (`258a`) bank framing profiles.
 *
 * SiNoWealth firmware (libratbag's `driver-sinowealth.c` documents the same
 * framing, MIT) exposes its settings as one bank addressed by a short command
 * on feature report 5: the command selects what feature report 8 answers or
 * accepts, and settings travel as one block that is read, modified and
 * written back whole. The framing is shared, the banks inside it are not:
 * byte 9 of the settings bank and the ASCII identify answer tell the devices
 * apart ("2945"/0x13 is the Redragon M690 PRO, "2315"/0x11 is the Cosmic Byte
 * Kilonova 3335IC).
 *
 * The M690 PRO, the framing's first fully decoded member, keeps its codec in
 * `@openmouse/protocol/redragon`; the shared numbers here duplicate it
 * deliberately and are pinned together by `index.test.ts`, so the two
 * listings cannot silently diverge. This module is where a third member's
 * footprints would go.
 *
 * Evidence: the Redragon bank's USBPcap captures
 * (docs/redragon-m690-pro-testing.md) and a read-only probing session against
 * a Cosmic Byte Kilonova 3335IC dongle under Windows with node-hid
 * (docs/kilonova-3335ic.md).
 */
export declare const SINOWEALTH_VENDOR_ID = 9610;
/** Vendor collection on USB interface 1 carrying feature reports 5 and 8. */
export declare const SINOWEALTH_USAGE_PAGE = 65280;
export declare const SINOWEALTH_USAGE = 1;
/** 7-byte feature report (report id extra on the wire): commands and their answers. */
export declare const SINOWEALTH_COMMAND_REPORT_ID = 5;
export declare const SINOWEALTH_COMMAND_LENGTH = 8;
/** 519-byte feature report (report id extra): settings and button banks. */
export declare const SINOWEALTH_BLOCK_REPORT_ID = 8;
export declare const SINOWEALTH_BLOCK_LENGTH = 520;
export declare const SINOWEALTH_CMD_IDENTIFY = 1;
/** Receiver only: whether the mouse is linked (`[05 80 01 ..]`) or off/asleep (`[05 80 00 ..]`). */
export declare const SINOWEALTH_CMD_LINK = 128;
/** Polled every 30 s by the vendor apps: connection and battery. */
export declare const SINOWEALTH_CMD_STATUS = 144;
/** Settings-bank length, report id included. */
export declare const SINOWEALTH_CONFIG_LENGTH = 154;
/** Button-bank length, report id included. */
export declare const SINOWEALTH_BUTTONS_LENGTH = 88;
export interface SinowealthBankDevice {
    /** ASCII string the identify command answers, exactly: "2315" on the Kilonova 3335IC. */
    deviceId: string;
    /** Byte 9 of every settings bank seen; what the browser-viable check reads. */
    modelByte: number;
    /** The brand OpenMouse reports for the device, as `MouseStatus["brand"]` spells it. */
    brand: "Redragon" | "Cosmic Byte";
    name: string;
}
/**
 * The banks the codecs know so far. The M690 PRO's numbers duplicate
 * `@openmouse/protocol/redragon`'s (see `index.test.ts`).
 */
export declare const SINOWEALTH_M690_PRO: SinowealthBankDevice;
/**
 * The Cosmic Byte Kilonova 3335IC's dongle (SiNoWealth `258a:002f`, the M690
 * PRO receiver's id). Its settings bank shares the lengths and the `a5 00`
 * end marker but its interior layout is not decoded (its stage-table bytes do
 * not name the M690 PRO's DPI list), so this profile carries identity only;
 * see docs/kilonova-3335ic.md for the captures and open questions.
 */
export declare const SINOWEALTH_KILONOVA_3335IC: SinowealthBankDevice;
/** Every bank-framing device a codec lists, in discovery order. */
export declare const SINOWEALTH_BANK_DEVICES: readonly SinowealthBankDevice[];
/** Resolves a settings bank to the device it belongs to, or null when it is not one. */
export declare function sinowealthDeviceOfBlock(block: Uint8Array): SinowealthBankDevice | null;
/** A 7-byte command frame, report id first: `[05 cmd 00 00 00 00 00 00]`. */
export declare function sinowealthEncodeCommand(command: number): Uint8Array;
/** Throws unless `reply` is report 5 answering `command`. */
export declare function sinowealthCheckCommandReply(reply: Uint8Array, command: number): void;
/**
 * Throws unless `block` is a report-8 answer to `command` long enough to hold
 * `length` bytes. The settings bank also ends in the family's `a5 00` marker
 * (captured on the M690 PRO and the Kilonova 3335IC alike); the marker fits
 * inside a 520-byte read, beyond `length`.
 */
export declare function sinowealthCheckBlock(block: Uint8Array, command: number, length: number): void;
/** `[05 01 32 33 31 35 ..]` -> "2315". */
export declare function sinowealthDecodeIdentity(reply: Uint8Array): string;
/** `[05 80 01 01 ..]` linked; `[05 80 00 01 ..]` mouse off or asleep. */
export declare function sinowealthDecodeLink(reply: Uint8Array): boolean;
export interface SinowealthStatus {
    wireless: boolean;
    /** Battery percent: the receiver's byte, or 100 once a cable reports the battery charged. */
    batteryPercent: number | null;
    /** Over a cable only: `01` charging, `02` charged (M690 PRO captures). */
    charge: "Charging" | "Full" | null;
    raw: number;
}
/**
 * `[05 90 11 46 ..]` through a receiver: bit 0 of byte 2 selects wireless
 * and byte 3 is the battery percent (captured 0x46 -> 70 on the Kilonova
 * 3335IC's dongle, the M690 PRO receiver answers the same shape with 0x64 ->
 * 100). Over a cable byte 3 is the charge state (`01` charging, `02`
 * charged) per the M690 PRO captures; no wired Kilonova path has been seen.
 */
export declare function sinowealthDecodeStatus(reply: Uint8Array): SinowealthStatus;
export declare const KILONOVA_POLLING_CODES: Readonly<Record<number, number>>;
export declare const KILONOVA_POLLING_RATES: readonly [125, 250, 500, 1000];
export declare function sinowealthDecodeKilonovaConfig(block: Uint8Array): {
    stageCount: number;
    activeStage: number;
    dpiStages: number[];
    pollingHz: number | null;
};
export declare function sinowealthWithKilonovaPollingRate(block: Uint8Array, hz: number): Uint8Array;
export declare function sinowealthWithKilonovaActiveStage(block: Uint8Array, stage: number): Uint8Array;
export declare function sinowealthWithKilonovaStageDpi(block: Uint8Array, stage: number, dpi: number): Uint8Array;
//# sourceMappingURL=index.d.ts.map