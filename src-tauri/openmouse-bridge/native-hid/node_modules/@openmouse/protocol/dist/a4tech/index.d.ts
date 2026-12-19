/**
 * A4Tech Bloody feature-report protocol.
 *
 * Every setting travels as a 64-byte HID feature report with report id 7 on
 * the vendor collection (usage page 0xFF32). The reply to a feature request
 * comes back through the same report id, so a client sends a request with
 * `SET_REPORT` and reads the answer with `GET_REPORT`.
 *
 * Only encoders and parsers live here; transport belongs to the WebHID driver
 * under `src/drivers/a4tech/`.
 *
 * Hardware evidence: A4Tech Bloody R36 Ultra, USB `09da:fa38` (2.4 GHz
 * receiver), vendor collection `ff32:0438`, firmware 0x15. The DPI and
 * polling-rate encodings were written and read back on that unit; see
 * `docs/a4tech-r36-ultra.md` in this repository for the measured frames.
 */
/** A4Tech USB vendor id (`09da`). */
export declare const A4TECH_VENDOR_ID = 2522;
/** Vendor collection that carries the configuration protocol. */
export declare const A4TECH_USAGE_PAGE = 65330;
/** Report id of the configuration feature report. */
export declare const A4TECH_REPORT_ID = 7;
/** Feature report length including the report id. */
export declare const A4TECH_REPORT_LENGTH = 64;
/** Payload length the driver passes to `sendFeatureReport` (id excluded). */
export declare const A4TECH_PAYLOAD_LENGTH: number;
/**
 * Wire product ids whose receiver exposes the `ff32` collection. The
 * configuration family byte inside the 0x1f reply is the real model check;
 * a product id alone is never treated as proof of support.
 */
export declare const A4TECH_PRODUCT_IDS: readonly [64056];
/** Configuration family the protocol was verified against. */
export declare const A4TECH_R36_ULTRA_FAMILY = 1080;
export declare const A4TECH_COMMAND: {
    readonly info: 31;
    readonly memoryRead: 2;
    readonly unlock: 37;
    readonly sensitivity: 13;
    readonly status: 6;
    readonly statusReporting: 9;
    readonly brightness: 17;
    readonly configBlock: 47;
};
/**
 * Secret the firmware needs before it answers `0x02` memory reads. Without it
 * the reply to a read is 16 zero bytes; with it the reply carries the data.
 * The four bytes spell "RIB" in the firmware image.
 */
export declare const A4TECH_UNLOCK_PAYLOAD: readonly [0, 0, 82, 73, 24, 34, 1];
/** Bytes of a memory read that fit in one reply. */
export declare const A4TECH_READ_WORDS = 28;
/**
 * Polling-rate codes carried in byte 13 of the `0x0d` report and echoed at
 * byte 13 of the status report.
 *
 * Measured on the R36 Ultra: 0x01 is 1000 Hz and 0x11 is 2000 Hz, both written
 * and read back. Older Bloody models use the 125/250/500/1000 codes below
 * (`gazab`), so they are listed for the shared driver but stay disabled on the
 * R36 Ultra until that unit is measured.
 */
export declare const A4TECH_POLLING_CODES: ReadonlyMap<number, number>;
/**
 * Rate codes the R36 Ultra echoes in byte 13 of its status report, measured on
 * hardware: 0x01 is 1000 Hz and 0x11 is 2000 Hz. The report reuses byte 12 and
 * 13 for the CPI code and this rate code; older Bloody models carry the rate
 * at a different offset, so this list is the R36 Ultra's only.
 */
export declare const A4TECH_R36_ULTRA_RATE_BY_CODE: ReadonlyMap<number, number>;
/** Rate the R36 Ultra runs at for a status-report rate code, or null when unknown. */
export declare function a4techR36UltraPollingRate(code: number): number | null;
/** Rate code the R36 Ultra accepts for a rate, or null when it has none. */
export declare function a4techR36UltraPollingCode(rate: number): number | null;
/**
 * Linked-axis CPI encoding, from the vendor WorkShop encoder
 * (`code = floor((CPI + 22) / 44) - 1`, both scales 64). `scale` is the byte
 * the linked encoding writes for both axes.
 */
export declare const A4TECH_LINKED_SCALE = 64;
/** Highest CPI the linked encoding stays exact for. */
export declare const A4TECH_LINKED_MAX_CPI = 12000;
/** Lowest cpi a preset may carry. */
export declare const A4TECH_MIN_CPI = 100;
/**
 * `code` byte for a linked-axis CPI value. The inverse of `a4techCpiFromCode`
 * for the codes the slider produces.
 */
export declare function a4techCpiCode(cpi: number): number;
/**
 * CPI value a linked-axis `code` byte stands for.
 *
 * The vendor encoder rounds down, so a code decodes to the top of its
 * 44-CPI bucket: 0x16 is the 1000 CPI setting and decodes to 1012. Callers
 * that show a value from the mouse should snap it back to the grid with
 * `a4techCpiFromCode(code) - 22`, which is the 1000 the slider displayed.
 * Sixteen scales 0x40 means "sensor base"; the code alone selects the bucket.
 */
export declare function a4techCpiFromCode(code: number): number;
/**
 * The CPI a user sees for a stored `code`: the value WorkShop's slider showed
 * before it encoded, i.e. the middle band of the code's 44-CPI bucket.
 */
export declare function a4techNominalCpi(code: number): number;
/**
 * One DPI preset: the four payload bytes a `0x0d` report carries after the
 * level count and the selected index.
 */
export interface A4TechCpiPreset {
    /** X scale byte, 0x40 for a linked-axis preset. */
    scaleX: number;
    /** Y scale byte. */
    scaleY: number;
    /** Sensor CPI code. */
    code: number;
}
/** Linked-axis preset for one CPI value. */
export declare function a4techLinkedPreset(cpi: number): A4TechCpiPreset;
/** The X and Y CPI a preset decodes to. */
export declare function a4techPresetCpi(preset: A4TechCpiPreset): {
    x: number;
    y: number;
};
/** Build the `0x0d` request body that makes `preset` active at `level`. */
export declare function a4techSensitivityRequest(levelCount: number, level: number, preset: A4TechCpiPreset, pollingCode: number): Uint8Array;
/** Reply to `0x1f`: configuration family and firmware version. */
export interface A4TechInfo {
    family: number;
    firmware: number;
    flags: number;
}
/**
 * Parse a `0x1f` reply. Offsets follow the reply frame, including the report
 * id at byte 0 and the echoed opcode at byte 1.
 */
export declare function a4techParseInfo(reply: Uint8Array): A4TechInfo;
/** Fields of the `0x06` status report that describe the active sensitivity. */
export interface A4TechStatus {
    levelCount: number;
    level: number;
    scaleX: number;
    scaleY: number;
    code: number;
    pollingCode: number;
}
/**
 * Level index to put in a `0x0d` request.
 *
 * The status report shows the active level 1-based (levels 1..5 for a table of
 * four), while the `0x0d` request wants the zero-based index: on the R36 Ultra
 * a request carrying 4 selected the fifth level. This converts one to the
 * other and refuses an index outside the table.
 */
export declare function a4techRequestLevel(status: A4TechStatus): number;
/**
 * Parse the `07 01` status report. Byte 2 carries flags that are not part of
 * any setting; everything from byte 8 on describes the active sensitivity.
 */
export declare function a4techParseStatus(report: Uint8Array): A4TechStatus | null;
/** Enable or disable the status input reports with a `0x09` request. */
export declare function a4techStatusRequest(enabled: boolean): Uint8Array;
/** Body of a `0x02` memory read of `words` 16-bit words from `address`. */
export declare function a4techMemoryReadRequest(address: number, words: number): Uint8Array;
/**
 * Data bytes of a `0x02` reply, or null while the mouse has not filled it in.
 * The reply echoes the request at bytes 2..4 and the data starts at byte 8.
 */
export declare function a4techMemoryReadReply(reply: Uint8Array): Uint8Array | null;
/**
 * Recompute the two checksum words of a Bloody configuration block.
 *
 * Word 2 is the sum of the data words and word 3 the index-weighted sum, both
 * modulo 2^16 and both counting from word 4. Confirmed against the sensitivity
 * blocks of an A7 and an A70 dump in the public reverse-engineering notes.
 */
export declare function a4techBlockChecksums(words: readonly number[]): {
    sum: number;
    weighted: number;
};
//# sourceMappingURL=index.d.ts.map