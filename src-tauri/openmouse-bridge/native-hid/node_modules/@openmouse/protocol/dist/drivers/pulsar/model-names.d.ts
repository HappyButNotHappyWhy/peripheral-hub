export declare const PULSAR_MODEL_NAMES: ReadonlyMap<number, string>;
/**
 * Pulsar's Nordic-chipset wireless mice (VID 0x3554, CID 6). Every one of
 * them shares the same USB product ids (0xf507 by cable, 0xf508/0xf509
 * through a receiver), so the MID returned by the 0x01 handshake is the only
 * thing that names the model. The table is Fusion's own Cfg.ini model list
 * (`MODELS_BY_MID`) as read by packerlschupfer/pulsar-mouse-linux.
 *
 * A MID outside this table keeps the WebHID product name: a product id is
 * shared by 21 models, so guessing would be worse than saying "receiver".
 */
export declare const PULSAR_NORDIC_MODEL_NAMES: ReadonlyMap<number, string>;
/** Model name for a Nordic-family Pulsar mouse, or null when the MID is unknown. */
export declare function pulsarNordicModelName(cid: number, mid: number): string | null;
/**
 * Nordic models with four side buttons (Fusion's KM=14 key matrix): the two
 * regular side buttons plus a right-hand pair. On the other 17 models slots
 * 0x78 and 0x7C hold firmware data, so they must not be offered as buttons.
 */
export declare const PULSAR_NORDIC_RIGHT_FLANK_MIDS: ReadonlySet<number>;
//# sourceMappingURL=model-names.d.ts.map