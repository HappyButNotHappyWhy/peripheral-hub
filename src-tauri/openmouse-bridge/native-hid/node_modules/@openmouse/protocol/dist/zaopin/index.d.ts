import type { LamzuAtlantisProduct } from "../lamzu/atlantis.js";
/**
 * Zaopin's CompX generation — vendor id 0x3554 and the report-8 flash
 * protocol this package already implements for the Lamzu Atlantis
 * generation and Scyrox. Like Scyrox, this module adds only the product
 * catalog and the device identity; transport, flash layout and field sealing
 * are inherited. Rate bytes follow CompX's own table (`rateFamily: "pulsar"`),
 * and the DPI stages sit in the legacy fields at flash 12, 50 DPI per step.
 *
 * Evidence: hrtz by AzaeK (AGPL-3.0), hardware-tested on a Z1 PRO MAX (MID 4)
 * and a Z2 (MID 11) — https://github.com/azaek/hrtz/blob/main/docs/PROTOCOL.md
 * and its src-tauri/src/mice/compx/models.rs, which carry the handshake
 * layout, the MID and device-type tables and the per-sensor limits used here.
 *
 * Verified on hardware: a Z1 PRO (MID 1, firmware v1.09) on receiver 0xf524
 * and on its cable (0xf526) — full read, and polling, DPI stage, debounce,
 * motion sync, angle snapping, ripple and lift-off writes read back
 * (docs/zaopin-testing.md). 0xf527 (8K receiver) and the PAW3950 models are
 * untested and stay `verified: false`. Left out on purpose: sleep (Zaopin keeps it at flash 0xBB
 * in seconds, not the Atlantis 0xAD in 10 s units), flash 0xB9 (an LP/HP/
 * Corded sensor-mode enum, not the boolean hyper mode), flash 0xB5/0xB7 (a
 * peak-performance timeout on Zaopin, semantics unverified), and the Z11
 * (MID 9, PAW3311 DPI table).
 */
export declare const ZAOPIN_VENDOR_ID = 13652;
/** Every Zaopin answers the handshake with CID 7; the model is the MID. */
export declare const ZAOPIN_CID = 7;
/** Opaque key bytes for the handshake; fixed (as on Scyrox) so traces reproduce. */
export declare const ZAOPIN_HANDSHAKE_KEY: readonly number[];
/** Command 0x01's payload: four opaque key bytes, then four zero bytes. */
export declare function zaopinEncodeHandshake(key?: readonly number[]): number[];
export interface ZaopinIdentity {
    cid: number;
    mid: number;
    /** Connection type, see zaopinMaxPollingHz. */
    type: number;
}
/**
 * CID, MID and type from the handshake reply's payload offsets 4-6. A
 * receiver with no mouse awake answers CID 0 and MID 0, which this still
 * returns; the caller decides that is not an identity yet.
 */
export declare function zaopinDecodeHandshake(payload: Uint8Array): ZaopinIdentity | null;
export interface ZaopinModel {
    model: string;
    sensor: "PAW3395" | "PAW3950";
    maxDpi: number;
}
export declare function zaopinModelForMid(mid: number): ZaopinModel | undefined;
/** The PAW3950's heights: code 3 = 0.7 mm, 1 = 1 mm, 2 = 2 mm, as on Scyrox. */
export declare const ZAOPIN_3950_LIFT_OFF_STOP_CODES: {
    readonly Low: 3;
    readonly Medium: 1;
    readonly High: 2;
};
/**
 * The polling ceiling the handshake's type names: 0 wireless 1K, 1 wireless
 * 4K, 2 wired 1K, 3 wired 8K, 4 wireless 2K, 5 wireless 8K.
 */
export declare function zaopinMaxPollingHz(type: number): number | undefined;
/** Every rate the CompX table encodes, up to 8,000 Hz. */
export declare const ZAOPIN_POLLING_RATES: readonly number[];
/** Product ids only Zaopin uses; 0xF50F/0xF50D are shared with Lamzu's Atlantis. */
export declare const ZAOPIN_PRODUCT_IDS: readonly number[];
export type ZaopinProduct = LamzuAtlantisProduct;
export declare const ZAOPIN_PRODUCTS: ReadonlyMap<number, ZaopinProduct>;
export declare function zaopinProduct(vendorId: number, productId: number): ZaopinProduct | undefined;
//# sourceMappingURL=index.d.ts.map