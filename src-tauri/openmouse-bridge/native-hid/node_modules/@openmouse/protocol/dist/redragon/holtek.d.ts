export declare const REDRAGON_VENDOR_ID = 1241;
export declare const REDRAGON_CONFIG_USAGE_PAGE = 65440;
export declare const REDRAGON_CONFIG_USAGE = 1;
export declare const REDRAGON_REPORT_ID = 2;
export declare const REDRAGON_REPORT_SIZE = 16;
/** First payload byte of a config write (report id excluded). */
export declare const REDRAGON_CMD_WRITE = 243;
/** First payload byte of a settings read (report id excluded). */
export declare const REDRAGON_CMD_READ = 242;
/** First payload byte of the session bracket (report id excluded). */
export declare const REDRAGON_CMD_HELLO = 245;
/** First payload byte of a commit write (report id excluded). */
export declare const REDRAGON_CMD_COMMIT = 241;
/** First payload byte of every GET_FEATURE answer (report id excluded). */
export declare const REDRAGON_REPLY_TAG = 8;
/** Length of the answer header before the data bytes (report id excluded). */
export declare const REDRAGON_REPLY_HEADER = 7;
/**
 * Byte 3 of a read answer is this plus the address high byte on the
 * M612/M724. RDCfg's Holtek OEM firmware family is otherwise identical; the
 * M901 answers with 0x60 instead (see `m901.ts`).
 */
export declare const REDRAGON_REPLY_ADDRESS_BASE = 50;
/** Most data bytes one read or write frame carries. */
export declare const REDRAGON_MAX_TRANSFER = 8;
/** Write section of the commit block. */
export declare const REDRAGON_COMMIT_SECTION = 2;
/**
 * Commit codes RDCfg sends after a button write (`SendButtonRefesh`), in
 * order. Each reloads one area (01 profile, 02 DPI, 04 lighting, 08 polling
 * and lift-off); a write without its commit is stored but only takes effect
 * at boot. The whole block is sent after every write.
 */
export declare const REDRAGON_COMMIT_CODES: readonly [4, 1, 2, 8, 16];
export declare const REDRAGON_POLLING_RATES: readonly [125, 250, 500, 1000];
/** Polling code per rate: code = 1000 / Hz. */
export declare const REDRAGON_POLLING_CODES: Readonly<Record<number, number>>;
/** `[02 F3 addrLo addrHi len 00 00 00 data...]` (full frame, report id included). */
export declare function redragonEncodeWrite(address: number, data: ArrayLike<number>): Uint8Array;
/** `[02 F2 addrLo addrHi len ...]` (full frame, report id included). */
export declare function redragonEncodeRead(address: number, length: number): Uint8Array;
/**
 * Validates the GET_FEATURE answer to `redragonEncodeRead(address, length)`
 * and returns its data bytes. Accepts the answer with or without the leading
 * report id, since WebHID and hidraw differ there. `addressBase` is byte 3's
 * constant for this firmware: `REDRAGON_REPLY_ADDRESS_BASE` unless a model
 * documents another (see `RedragonModel.replyAddressBase`).
 */
export declare function redragonDecodeRead(answer: Uint8Array, address: number, length: number, addressBase?: number): Uint8Array;
/** Session bracket frame: `[02 F5 00]` opens, `[02 F5 01]` closes. */
export declare function redragonSession(begin: boolean): Uint8Array;
/** One commit write `[02 F1 02 code]` (full frame, report id included). */
export declare function redragonEncodeCommit(code: number): Uint8Array;
export declare const REDRAGON_PROFILE_COUNT = 5;
/** Active onboard profile `[profile, 00]`, 0-4. */
export declare const REDRAGON_ACTIVE_PROFILE_ADDRESS = 44;
/** Extra commit RDCfg's MODE select sends before the commit block. */
export declare const REDRAGON_PROFILE_SELECT_CODE = 1;
/** Polling code of profile p at `0x32 + 2p`, `[1000 / Hz, 00]`. */
export declare const REDRAGON_POLL_ADDRESS = 50;
/**
 * Per-profile block bases. `base + 0` is the active DPI stage (0-4); stage
 * slot `n` is the 5 bytes at `base + 2 + 6n`: `[enabled, x, xRange, y, yRange]`.
 */
export declare const REDRAGON_PROFILE_BASES: readonly [66, 258, 434, 610, 786];
export declare const REDRAGON_STAGE_COUNT = 5;
export declare const REDRAGON_SLOT_LENGTH = 5;
/** Button slot `s` of profile p is the 4 bytes at `button base + 4s`. */
export declare const REDRAGON_BUTTON_BASES: readonly [130, 322, 498, 674, 850];
export declare const REDRAGON_BUTTON_LENGTH = 4;
export declare function redragonPollAddress(profile: number): number;
/** Address of one DPI stage slot. */
export declare function redragonSlotAddress(profile: number, stage: number): number;
export interface RedragonDpiCode {
    value: number;
    range: 0 | 1;
}
/** Slider position whose label is nearest to `dpi` (ties go to the lower one). */
export declare function redragonNearestDpiPosition(labels: readonly number[], dpi: number, model: string): number;
/**
 * Keyboard assignments are `[8F, modifiers, usage]` with the HID keyboard
 * modifier bits (1 Ctrl, 2 Shift, 4 Alt, 8 Win) and usage IDs (RDCfg's
 * COMBO KEY and shortcut menus).
 */
export declare const REDRAGON_KEY_ACTION = 143;
/** RDCfg's SINGLE KEY writes `[90 00 usage 00]` instead (action table `DAT_0049f280`). */
export declare const REDRAGON_SINGLE_KEY_ACTION = 144;
export interface RedragonButtonCodec {
    /** Every action name `encode` accepts, in display order. */
    options: readonly string[];
    /** Four-byte slot value for an action name from `options`. */
    encode(action: string): number[];
    /**
     * Names a slot value: an offered action where the bytes match one exactly,
     * any other keyboard combination by its keys, and anything else (macros,
     * RDCfg's advanced actions) as its raw bytes.
     */
    decode(value: ArrayLike<number>): string;
}
/**
 * Button codec over a model's single-action list plus the shared shortcuts
 * and keys; `keyPrefix` is what a plain "Key X" writes before the usage.
 */
export declare function redragonButtonCodec(model: string, actions: ReadonlyArray<readonly [string, readonly number[]]>, keyPrefix?: readonly number[]): RedragonButtonCodec;
/** What differs between the Holtek models; the memory layout above is shared. */
export interface RedragonModel {
    /** Catalog model, e.g. "M724". */
    model: string;
    productId: number;
    /**
     * Byte 3's constant in a read answer: `addressBase + addressHigh`. Defaults
     * to `REDRAGON_REPLY_ADDRESS_BASE`; the M901 firmware answers 0x60.
     */
    replyAddressBase?: number;
    dpi: {
        /** RDCfg slider labels, ascending. */
        labels: readonly number[];
        /** Step the DPI editor offers. */
        step: number;
        /** Snaps to the nearest label and returns it with its wire code. */
        encode(dpi: number): RedragonDpiCode & {
            dpi: number;
        };
        decode(value: number, range: number): number;
    };
    /**
     * Button names and slot offsets from the profile's button base, in slot
     * order. Omitted where the layout has not been captured, which hides the
     * button editor instead of guessing at someone's side buttons.
     */
    buttons?: {
        names: readonly string[];
        offsets: readonly number[];
    } & RedragonButtonCodec;
    /**
     * `effect`: one global effect selector plus a parameter block per effect
     * (M612, RDCfg's `PRODUCT/Light=4` path). `profile`: one block per
     * profile at `0x448 + 8p` (M724, `PRODUCT/Light=0`). Omitted where the
     * effect table is unknown.
     */
    lighting?: "effect" | "profile";
    /** Lift-off `[level, 00]` (0 low, 1 medium, 2 high), where the mouse honours it. */
    liftOffAddress?: number;
}
//# sourceMappingURL=holtek.d.ts.map