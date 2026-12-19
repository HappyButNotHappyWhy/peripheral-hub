/**
 * Amkette XS series on the 0x04F3 OEM firmware it shares with the Ryunix Kyu Pro
 * MX1. The wire protocol, telemetry and command encoders are shared and live in
 * `@openmouse/protocol/ryunix`; this module holds only what identifies the
 * Amkette models: their IDs, collection usage, product strings and Bluetooth
 * names. See `docs/amkette-xs-flow-testing.md` for the evidence.
 */
/**
 * Bluetooth LE product ID of the Amkette XS Flow 2 Speed. Amkette's
 * configurator treats any ID other than 0x026E and 0x026F as Bluetooth.
 */
export declare const AMKETTE_XS_BLUETOOTH_PRODUCT_ID = 621;
/**
 * The Amkette XS firmware publishes the same configuration channel on usage
 * 0x00 of page 0x0A, on all three paths, where the Kyu Pro MX1 contribution
 * saw usage 0xC7. The usage keeps the two drivers apart.
 */
export declare const AMKETTE_XS_USAGE = 0;
export declare const AMKETTE_XS_PRODUCT_IDS: ReadonlySet<number>;
export interface AmketteXsModel {
    /** Retail name shown to the user. */
    name: string;
    /** The USB product string the model reports, as Amkette's configurator labels it. */
    productStrings: readonly string[];
    /**
     * Base of the Bluetooth LE name; the mouse keeps three Bluetooth slots and
     * appends the active slot, e.g. "XS speed 2". Null where not known.
     */
    bluetoothLabel: string | null;
    /** Lighting scheme in the vendor app (`RYUNIX_LIGHTING_SCHEMES` in `@openmouse/protocol/ryunix`). */
    lightingScheme: number;
    /** True once an owned unit has been seen reporting `productStrings`. */
    verified: boolean;
}
/**
 * Amkette XS models on this firmware. Each configurator names its device with a
 * short label; an owned XS Flow 2 Speed reports that label ("XS Speed") as its
 * USB product string on the cable. Over Bluetooth LE it advertises "XS speed" plus
 * the active slot (the mouse holds three; "XS speed 2" was seen on slot 2, the
 * other slots are as the owner described them). The other two models' labels are
 * taken from their configurators and have not been seen on hardware.
 */
export declare const AMKETTE_XS_MODELS: readonly AmketteXsModel[];
/**
 * The Amkette model a product string names: a USB label or a Bluetooth slot
 * name. Retail names are not matched, since the firmware has not been seen to
 * report them.
 */
export declare function amketteXsModel(productName: string | null | undefined): AmketteXsModel | null;
/**
 * Name shown when the firmware reports no model name. The driver is chosen by
 * the usage-0x00 collection, which has only been seen on an Amkette mouse, so an
 * unnamed device is shown as Amkette's XS series rather than a specific model.
 */
export declare const AMKETTE_XS_FALLBACK_NAME = "XS series";
/**
 * True for the generic strings the 2.4 GHz receiver reports ("2.4G Wireless
 * Receiver"), which name the dongle rather than the mouse.
 */
export declare function amketteIsReceiverName(name: string | null | undefined): boolean;
/** The Bluetooth slot (1-3) a name like "XS speed 2" advertises for a model, or null. */
export declare function amketteBluetoothSlot(productName: string | null | undefined, model?: AmketteXsModel): number | null;
//# sourceMappingURL=xs.d.ts.map