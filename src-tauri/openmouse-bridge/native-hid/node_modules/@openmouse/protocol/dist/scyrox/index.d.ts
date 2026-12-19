import type { LamzuAtlantisProduct } from "../lamzu/atlantis.js";
/**
 * Scyrox's CompX generation — vendor id 0x3554 and the report-8 flash
 * protocol this package already implements for the Lamzu Atlantis generation,
 * the Pulsar 4K receiver, VGN and Teevolution. Scyrox is one more brand on
 * CompX's ODM stack, so this module adds only the product catalog and the
 * device identity; the transport, flash layout and field sealing are
 * inherited from the shared family modules. Two things are not inherited:
 * the rate bytes follow CompX's own table, not Lamzu's (both products declare
 * the "pulsar" rate family), and the 3955 sensor keeps its DPI stage values
 * in a region of their own rather than the legacy fields (both declare
 * dpiLayout "sensor3955").
 *
 * Verified read-only on a Scyrox V8S, mouse firmware v5.07: the wired mouse
 * 0x3554:0xf515 and its "Scyrox Turbo 8k dongle" receiver 0x3554:0xf517 — see
 * docs/scyrox-v8s-testing.md. Every other flash field the Atlantis client
 * reads decoded cleanly on both transports; no write has been exercised yet.
 *
 * The older V8 ("SCYROX 8K Dongle", 0x3554:0xf5f7, mouse firmware v2.22) runs
 * a 3950 sensor and keeps its DPI stages in the legacy fields; it was read on
 * hardware and its polling rate written and read back, see
 * docs/scyrox-v8-testing.md.
 */
export declare const SCYROX_VENDOR_ID = 13652;
/** The V8S identity from the command 0x01 handshake, read on wired 0xf515. */
export declare const SCYROX_V8S_CID = 62;
export declare const SCYROX_V8S_MID = 5;
/**
 * Every Scyrox reports CID 62 (0x3e); the model is the MID, not the product
 * id. The vendor configurator (S-center 3.1.0, cfg.json) groups the MIDs by
 * model and gives the V8 and the V6 the same 3950 sensor, 30,000 DPI ceiling
 * and controls, so a V6 enumerates on the V8's product ids and only its name
 * differs. Hardware: a wired V8 (0xf5f6, firmware v2.20) answered CID 0x3e,
 * MID 0x01, type 0x02 (wired).
 */
export declare const SCYROX_CID = 62;
export declare const SCYROX_V8_MIDS: readonly number[];
export declare const SCYROX_V6_MIDS: readonly number[];
/**
 * The four key bytes this package sends in the handshake. The configurator
 * sends random ones, but the mouse treats them as an opaque key, so fixed
 * bytes keep captured traces reproducible.
 */
export declare const SCYROX_HANDSHAKE_KEY: readonly number[];
/**
 * The command 0x01 handshake payload as the configurator sends it: four key
 * bytes, then four zero bytes. A bare 0x01 is refused with status 1.
 */
export declare function scyroxEncodeHandshake(random?: readonly number[]): number[];
export interface ScyroxIdentity {
    cid: number;
    mid: number;
    /** Connection type: 0/1/4/5 wireless at 1K/4K/2K/8K, 2/3 wired at 1K/8K. */
    type: number;
}
/** Handshake type 3: a wired mouse with an 8K ceiling, per the configurator. */
export declare const SCYROX_TYPE_WIRED_8K = 3;
/**
 * Reads CID, MID and type from the handshake reply's payload (bytes 9-11 of
 * the raw report, which is payload offsets 4-6).
 */
export declare function scyroxDecodeHandshake(payload: Uint8Array): ScyroxIdentity | null;
/** The model a MID names, for the 3950 generation that shares product ids. */
export declare function scyroxModelForMid(mid: number): "V8" | "V6" | undefined;
/** Product ids this brand owns on CompX's shared vendor id. */
export declare const SCYROX_PRODUCT_IDS: readonly number[];
/**
 * The "20K" switch: 20,000 FPS sensor scanning, which the vendor configurator
 * offers in advanced settings and disables until Competitive Mode (this
 * driver's performance mode) is on. A one-byte field at flash 8, named
 * Scyrox20K in the vendor's own flash map.
 */
export declare const SCYROX_V8S_20K_ADDRESS = 8;
/**
 * The 3955's five lift-off heights, as codes 1-5 of the shared lift-off byte
 * (flash 10). From the configurator's UI strings, which list them per sensor;
 * the V8S read code 2 (0.9 mm) on both transports.
 */
export declare const SCYROX_V8S_LIFT_OFF_MILLIMETRES: readonly [0.7, 0.9, 1.2, 1.4, 1.6];
/** A Scyrox product; the descriptor shape is the shared Atlantis one. */
export type ScyroxProduct = LamzuAtlantisProduct;
/** Every rate the CompX table encodes, up to 8,000 Hz. */
export declare const SCYROX_POLLING_RATES_8K: readonly number[];
/**
 * The 3950's three lift-off heights. The configurator's English strings list
 * them as code 3 = 0.7 mm, 1 = 1 mm and 2 = 2 mm (mouse.sensor.LODOptions,
 * "3950"), so they map onto the shared stops low to high in that order. A
 * V8 read code 3 and a V6 read code 1.
 */
export declare const SCYROX_3950_LIFT_OFF_STOP_CODES: {
    readonly Low: 3;
    readonly Medium: 1;
    readonly High: 2;
};
/**
 * Both transports speak CompX's own rate bytes (`rateFamily: "pulsar"`): the
 * vendor configurator writes 0x10, 0x20 and 0x40 for 2,000, 4,000 and 8,000 Hz,
 * and the mouse held 0x20 while reporting 4,000 Hz. Neither Lamzu family fits —
 * "wired" would write 0x20 for 2,000 Hz, which this firmware reads as 4,000,
 * and the read-back would then confirm a rate the mouse is not on, while
 * "receiver" would write 0x10 for 1,000 Hz, which it reads as 2,000.
 */
export declare const SCYROX_PRODUCTS: ReadonlyMap<number, ScyroxProduct>;
export declare function scyroxProduct(vendorId: number, productId: number): ScyroxProduct | undefined;
//# sourceMappingURL=index.d.ts.map