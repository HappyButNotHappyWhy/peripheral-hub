/** @deprecated The "section" byte is the write length; use `redragonEncodeWrite`. */
export declare const REDRAGON_DPI_SECTION = 5;
/** @deprecated The "section" byte is the write length; use `redragonEncodeWrite`. */
export declare const REDRAGON_POLL_SECTION = 6;
/** @deprecated The polling "subcommand" is address `0x32`; use `redragonPollAddress`. */
export declare const REDRAGON_POLL_SUB = 50;
/** @deprecated The "profile" byte is the address high byte; use `redragonSlotAddress`. */
export declare const REDRAGON_PROFILE0 = 0;
/** @deprecated Profile 1's stage slot addresses; use `redragonSlotAddress(0, stage)`. */
export declare const REDRAGON_PROFILE0_DPI_SUBCMDS: readonly [68, 74, 80, 86, 92];
/** @deprecated Approximates RDCfg's table; use `redragonM724EncodeDpi`. */
export declare function redragonEncodeDpiValue(dpi: number): {
    value: number;
    range: 0 | 1;
};
/** @deprecated Approximates RDCfg's table; use `redragonM724DecodeDpi`. */
export declare function redragonDecodeDpiValue(value: number, range: 0 | 1): number;
/** @deprecated Profile 1 only; use `redragonEncodeWrite(redragonSlotAddress(...), ...)`. */
export declare function redragonEncodeDpiSlot(profile: number, level: number, dpiX: number, dpiY?: number): Uint8Array;
/** @deprecated Also sets profiles 2-3 to 1000 Hz; use `redragonPollAddress`. */
export declare function redragonEncodePollingRate(hz: number): Uint8Array;
/** @deprecated Use `redragonSession(true)`. */
export declare function redragonHello(): Uint8Array;
//# sourceMappingURL=deprecated.d.ts.map