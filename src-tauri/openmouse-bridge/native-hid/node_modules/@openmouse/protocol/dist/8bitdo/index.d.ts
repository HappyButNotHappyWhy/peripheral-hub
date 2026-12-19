/**
 * 8BitDo Retro R8 Mouse through its 2.4 GHz receiver (`2dc8:5206`).
 *
 * Sources, kept apart from guesses (see docs/8bitdo-retro-r8.md):
 *
 * - The vendor tool, 8BitDo Ultimate Software V2 (Windows V1.38), read
 *   statically: which commands it sends to this receiver, which reply bytes it
 *   checks, and where it reads each value from. No vendor code is copied here.
 * - Read-only replies captured from a Retro R8 NES Edition on Linux
 *   (receiver firmware with Realtek SDK string "RTK20250227D"), including the
 *   DPI button stepping the active stage while the replies were watched.
 *
 * Wire format, on the receiver's vendor collection (usage page 0xFF00, usage
 * 0x01), 64-byte unnumbered output and input reports:
 *
 * - mouse settings: `01 06 <cmd> 01 [args]` reads. The receiver acknowledges
 *   at once with `21 06 <cmd> 01 … 14` while it forwards the request over the
 *   air; the mouse's own reply `01 06 <cmd> 11 <payload>` follows a few ms
 *   later. Only the acknowledgement arrives when the mouse is asleep or
 *   switched off. The mouse answers ids it does not use with an empty `11`
 *   reply, so a reply is only trusted when it carries the expected payload;
 * - receiver: `06 <class> <id> 01` reads; the reply is `26 <class> <id> 11
 *   <payload>`.
 *
 * Writes use op `04` (`01 06 <cmd> 04 <payload>`), the vendor tool's layouts
 * for lift-off, the active DPI stage, the DPI table and the polling rate; the
 * reply sets bit `0x04` in byte 3. Only those reads and writes are encoded. The
 * R8 drops off the receiver on some mouse command ids the vendor tool never
 * sends (0x1E and 0x20), and the receiver's `06 04 …` / `06 07 …` frames are
 * its flash-erase and reset commands, so nothing else should be sent.
 */
export declare const EIGHTBITDO_VENDOR_ID = 11720;
/** Retro R8 2.4 GHz receiver. */
export declare const EIGHTBITDO_R8_RECEIVER_PRODUCT_ID = 20998;
/**
 * The same mouse over Bluetooth LE. It reports its battery through the
 * standard GATT Battery Service, which the operating system reads; the vendor
 * channel over Bluetooth is not mapped yet, so no driver claims this id.
 */
export declare const EIGHTBITDO_R8_BLUETOOTH_PRODUCT_ID = 20997;
export declare const EIGHTBITDO_PRODUCT_NAMES: ReadonlyMap<number, string>;
export declare const EIGHTBITDO_PRODUCT_IDS: readonly number[];
export declare const EIGHTBITDO_USAGE_PAGE = 65280;
export declare const EIGHTBITDO_USAGE = 1;
/** Output and input reports are unnumbered. */
export declare const EIGHTBITDO_REPORT_ID = 0;
export declare const EIGHTBITDO_REPORT_SIZE = 64;
/** Mouse setting commands, read with `01 06 <cmd> 01`. */
export declare const EIGHTBITDO_CMD: {
    readonly pollingRate: 13;
    readonly activeDpi: 18;
    readonly wheelDirection: 35;
    readonly wheelSpeed: 36;
    readonly edition: 37;
    readonly liftOff: 38;
    readonly leftHanded: 39;
    /** Takes one argument: 0 for the X axis, 1 for Y. */
    readonly dpiTable: 40;
};
/** Receiver queries, read with `06 <class> <id> 01`. */
export declare const EIGHTBITDO_RECEIVER_QUERY: {
    /** Payload byte 0 is 1 while the mouse is linked to the receiver. */
    readonly link: readonly [3, 10];
    /** The receiver's own firmware version; see `eightBitDoParseFirmwareVersion`. */
    readonly version: readonly [2, 3];
};
export type EightBitDoMouseCommand = (typeof EIGHTBITDO_CMD)[keyof typeof EIGHTBITDO_CMD];
export type EightBitDoReceiverQuery = (typeof EIGHTBITDO_RECEIVER_QUERY)[keyof typeof EIGHTBITDO_RECEIVER_QUERY];
/** 64-byte report that reads one mouse setting. */
export declare function eightBitDoEncodeMouseRead(command: EightBitDoMouseCommand, args?: readonly number[]): Uint8Array<ArrayBuffer>;
/**
 * 64-byte report that reads the mouse's firmware version: `01 04 04 01`, a
 * different class from the settings reads. The reply is `01 04 04 11 …`.
 */
export declare function eightBitDoEncodeMouseVersionRead(): Uint8Array<ArrayBuffer>;
/** 64-byte report that queries the receiver itself. */
export declare function eightBitDoEncodeReceiverRead(query: EightBitDoReceiverQuery): Uint8Array<ArrayBuffer>;
/**
 * Payload of the reply to `request`, or null when `reply` answers something
 * else, is the receiver's forwarding acknowledgement, or is too short.
 */
export declare function eightBitDoDecodeReply(reply: Uint8Array, request: Uint8Array): Uint8Array | null;
/**
 * True for the receiver's immediate acknowledgement of a mouse request. It is
 * not the answer: keep waiting for the mouse's own reply.
 */
export declare function eightBitDoIsForwarded(reply: Uint8Array, request: Uint8Array): boolean;
export declare function eightBitDoParseLink(payload: Uint8Array): boolean;
export interface EightBitDoActiveDpi {
    stageCount: number;
    /** 0-based. */
    activeStage: number;
    dpi: number;
}
/** `<stage count> <active stage> <dpi u16 LE>` followed by the stage table. */
export declare function eightBitDoParseActiveDpi(payload: Uint8Array): EightBitDoActiveDpi | null;
export interface EightBitDoDpiTable {
    axis: 0 | 1;
    /** Bit n set when stage n is enabled. */
    enabledMask: number;
    /** All six stored stages, enabled or not. */
    stages: number[];
}
/** `<axis> <enabled mask> <six dpi u16 LE>`. */
export declare function eightBitDoParseDpiTable(payload: Uint8Array): EightBitDoDpiTable | null;
/** Enabled stages in order. */
export declare function eightBitDoEnabledStages(table: EightBitDoDpiTable): number[];
export interface EightBitDoPolling {
    /** Rates the mouse offers, in Hz. */
    rates: number[];
    /** All six stored rate slots, unused ones 0; written back unchanged. */
    slots: number[];
    /** Byte 0 as the mouse reported it (the rate count); written back unchanged. */
    count: number;
    /** 0-based index into `rates`. */
    activeIndex: number;
    rateHz: number;
}
/** `<rate count> <active index> 00 00 <six rates u16 LE>`; unused slots are 0. */
export declare function eightBitDoParsePolling(payload: Uint8Array): EightBitDoPolling | null;
/** Lift-off setting: the vendor tool offers 1 (lower) and 2 (higher). */
export declare function eightBitDoParseLiftOff(payload: Uint8Array): 1 | 2 | null;
/** Shell editions, by the value the vendor tool picks the product picture with. */
export declare const EIGHTBITDO_R8_EDITIONS: ReadonlyMap<number, string>;
/**
 * Firmware version from a mouse (`01 04 04`) or receiver (`06 02 03`) version
 * reply: major in payload byte 8, minor in byte 14, shown as "11.03" the way
 * the vendor tool and 8BitDo's firmware catalog write it. Null when both are 0
 * or the payload is too short.
 */
export declare function eightBitDoParseFirmwareVersion(payload: Uint8Array): string | null;
/** The edition sits in payload byte 3. */
export declare function eightBitDoParseEdition(payload: Uint8Array): string | null;
/** DPI the vendor tool accepts for the Retro R8: 50 to 26,000 in steps of 50. */
export declare const EIGHTBITDO_R8_DPI: {
    readonly min: 50;
    readonly max: 26000;
    readonly step: 50;
};
export declare const EIGHTBITDO_DPI_STAGE_COUNT = 6;
export declare function eightBitDoIsValidDpi(dpi: number): boolean;
/** Lift-off level, 1 (lower) or 2 (higher): `01 06 26 04 <level>`. */
export declare function eightBitDoEncodeLiftOffWrite(level: 1 | 2): Uint8Array<ArrayBuffer>;
/**
 * Selects the active stage: `01 06 12 04 06 <slot> <dpi u16 LE>`, where `dpi`
 * is that slot's value in the table. The leading 6 is what the vendor tool
 * always sends (the stage count).
 */
export declare function eightBitDoEncodeActiveDpiWrite(slot: number, dpi: number): Uint8Array<ArrayBuffer>;
/** One axis of the stage table: `<axis> <enabled mask> <6 x dpi u16 LE>`. */
export declare function eightBitDoEncodeDpiTableWrite(table: EightBitDoDpiTable): Uint8Array<ArrayBuffer>;
/**
 * Polling: `<rate count> <active index> 00 00 00 00 <6 x Hz u16 LE>`. The
 * write carries the rates two bytes later than the read does, as the vendor
 * tool sends them; the rate list itself is written back unchanged.
 */
export declare function eightBitDoEncodePollingWrite(polling: EightBitDoPolling, activeIndex: number): Uint8Array<ArrayBuffer>;
//# sourceMappingURL=index.d.ts.map