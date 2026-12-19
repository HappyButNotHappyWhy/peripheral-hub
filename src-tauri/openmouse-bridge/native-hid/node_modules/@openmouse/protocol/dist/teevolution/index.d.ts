export declare const TEEVOLUTION_REPORT_ID = 8;
export declare const TEEVOLUTION_PACKET_LENGTH = 16;
/** RapidSync 8K LCD clock — separate HID collection from Compx report 8. */
export declare const TEEVOLUTION_LCD_REPORT_ID = 10;
export declare const TEEVOLUTION_LCD_PACKET_LENGTH = 40;
export declare const TEEVOLUTION_LCD_USAGE_PAGE = 65288;
export declare const TEEVOLUTION_LCD_USAGE = 2;
export declare const TEEVOLUTION_LCD_SET_TIME = 16;
export declare const TEEVOLUTION_MAX_CHUNK = 10;
export declare const TEEVOLUTION_DPI_MAX = 42000;
export declare const TEEVOLUTION_PRODUCT_IDS: Set<number>;
export declare const TEEVOLUTION_POLLING_RATES: readonly [125, 250, 500, 1000, 2000, 4000, 8000];
export declare const TEEVOLUTION_SLEEP_OPTIONS: readonly [1, 3, 6, 12, 30, 60, 180];
/** Teevolink "Highest performance" duration codes (flash 0xB7). */
export declare const TEEVOLUTION_PERFORMANCE_TIME_OPTIONS: readonly [1, 3, 6, 12, 30, 60, 90];
export declare const TEEVOLUTION_PERFORMANCE_TIME_LABELS: ReadonlyArray<readonly [number, string]>;
export declare const TEEVOLUTION_DPI_LIGHT_MODES: readonly [0, 1, 2];
export type TeevolutionDpiLightMode = typeof TEEVOLUTION_DPI_LIGHT_MODES[number];
export type TeevolutionSensorMode = "Eco" | "High" | "Ultra";
export type TeevolutionLiftOffDistance = "Low" | "Medium" | "High";
export interface TeevolutionDeviceProfile {
    cid: number;
    name: string;
    protocol: "compX-terra-v1";
    dpiStageCount: number;
    dpi: {
        min: number;
        standardMax: number;
        max: number;
        standardStep: number;
        highStep: number;
    };
    pollingRates: readonly number[];
    liftOffDistances: readonly TeevolutionLiftOffDistance[];
    debounce: {
        min: number;
        max: number;
    };
    sleepOptions: readonly number[];
    performanceTimeOptions: readonly number[];
    sensorModes: readonly Exclude<TeevolutionSensorMode, "Ultra">[];
    dpiLighting: {
        modes: readonly TeevolutionDpiLightMode[];
        brightness: {
            min: number;
            max: number;
        };
        speed: {
            min: number;
            max: number;
        };
    };
}
export declare const TEEVOLUTION_DEVICE_PROFILES: ReadonlyMap<number, TeevolutionDeviceProfile>;
export declare function teevolutionProfileForCid(cid: number): TeevolutionDeviceProfile | null;
export declare const TEEVOLUTION_COMMAND: {
    readonly encryptionData: 1;
    readonly deviceOnline: 3;
    readonly batteryLevel: 4;
    readonly writeFlashData: 7;
    readonly readFlashData: 8;
    readonly getCurrentConfig: 14;
    readonly setCurrentConfig: 15;
    readonly readVersionId: 18;
    readonly getDongleVersion: 29;
    readonly getRssi: 43;
};
/** Flash offsets used by Teevolink / Compx HUB for Terra Pro. */
export declare const TEEVOLUTION_FLASH: {
    readonly reportRate: 0;
    /** Number of enabled DPI stages (1…dpiStageCount). */
    readonly maxDpiStage: 2;
    /** Active DPI stage index (0-based). */
    readonly currentDpi: 4;
    readonly liftOffDistance: 10;
    /** Base of 4-byte DPI stage records. */
    readonly dpiValues: 12;
    readonly dpiLightMode: 76;
    readonly dpiLightBrightness: 78;
    readonly dpiLightSpeed: 80;
    readonly dpiLightState: 82;
    /** Base of 4-byte key-function records (one per physical button). */
    readonly keyFunction: 96;
    readonly debounceTime: 169;
    readonly motionSync: 171;
    readonly sleepTime: 173;
    readonly angleSnapping: 175;
    readonly rippleControl: 177;
    readonly performanceState: 181;
    readonly performanceTime: 183;
    readonly sensorMode: 185;
};
/** Teevolink MouseKeyFunction class byte stored at flash 0x60 + 4×index. */
export declare const TEEVOLUTION_KEY_CLASS: {
    readonly disable: 0;
    readonly mouse: 1;
    readonly dpi: 2;
    readonly tilt: 3;
};
export declare const TEEVOLUTION_BUTTONS: readonly [{
    readonly name: "Left";
    readonly index: 0;
}, {
    readonly name: "Right";
    readonly index: 1;
}, {
    readonly name: "Middle";
    readonly index: 2;
}, {
    readonly name: "Back";
    readonly index: 3;
}, {
    readonly name: "Forward";
    readonly index: 4;
}, {
    readonly name: "DPI";
    readonly index: 5;
}];
export type TeevolutionButtonName = (typeof TEEVOLUTION_BUTTONS)[number]["name"];
export interface TeevolutionButtonAction {
    label: string;
    cls: number;
    param: number;
}
/** Simple assignments the generic remap dropdown can write. */
export declare const TEEVOLUTION_BUTTON_ACTIONS: readonly TeevolutionButtonAction[];
export declare const TEEVOLUTION_BUTTON_OPTIONS: string[];
/**
 * What the reference firmware's own configurators offer (G-Wolves' web
 * driver, Dareu's panel). Tilt is Teevolution's addition, so the other brands
 * on this key table leave it out.
 */
export declare const TEEVOLUTION_SHARED_BUTTON_OPTIONS: string[];
export declare const TEEVOLUTION_KEY_RECORD_LENGTH = 4;
export declare const TEEVOLUTION_KEY_TABLE_LENGTH: number;
/** TeevoLink ProfileOptions: four firmware-managed flash banks. */
export declare const TEEVOLUTION_PROFILE_COUNT = 4;
export declare function teevolutionKeyFunctionAddress(index: number, buttons?: number): number;
export declare function teevolutionEncodeKeyFunction(cls: number, param: number): Uint8Array;
export declare function teevolutionDecodeKeyFunction(data: Uint8Array | readonly number[]): {
    cls: number;
    param: number;
    checksumValid: boolean;
};
export declare function teevolutionFindButtonAction(label: string): TeevolutionButtonAction | null;
export declare function teevolutionFindButton(name: string): (typeof TEEVOLUTION_BUTTONS)[number] | null;
export declare function teevolutionKeyFunctionLabel(data: Uint8Array | readonly number[]): string;
export declare function teevolutionIsLeftClick(cls: number, param: number): boolean;
export declare function teevolutionKeyTableHasLeftClick(table: Uint8Array | readonly number[], buttons?: number): boolean;
/**
 * `base` is where the key table starts inside `flash`: the default suits a
 * whole flash image read from address 0, and 0 suits a buffer holding just
 * the table. `buttons` trims the list for a mouse without a DPI slot.
 */
export declare function teevolutionDecodeButtonMappings(flash: Uint8Array | readonly number[], base?: number, buttons?: number): Record<string, string>;
/** Reads a flash range; each driver passes its own transport. */
export type TeevolutionFlashRead = (address: number, length: number) => Promise<Uint8Array>;
/**
 * The six key records on their own. Two records per read keeps every request
 * under the 10-byte payload cap these transports share.
 */
export declare function teevolutionReadKeyTable(read: TeevolutionFlashRead, buttons?: number): Promise<Uint8Array>;
/**
 * One remap, for any firmware that keeps this key table at this address
 * (Teevolution, Pulsar, Lamzu Atlantis, VGN F2, G-Wolves). Writes only the
 * record that changes and reads it back. Returns the confirmed action, or
 * null when the button already had it and nothing was written. `buttons`,
 * `names` and `actions` hold a driver to what its mouse actually offers; a
 * mouse with a right flank passes its own eight-slot name list.
 */
export declare function teevolutionRemapButton(read: TeevolutionFlashRead, write: (address: number, data: Uint8Array) => Promise<void>, button: string, action: string, { buttons, actions, names, }?: {
    buttons?: number;
    actions?: readonly string[];
    names?: readonly string[];
}): Promise<string | null>;
export declare const TEEVOLUTION_TYPE_MAX_POLL: Record<number, number>;
export interface TeevolutionBattery {
    percent: number | null;
    charging: boolean;
}
export declare function teevolutionPacketChecksum(packet: Uint8Array | readonly number[]): number;
export declare function teevolutionPacketChecksumIsValid(payload: Uint8Array | readonly number[]): boolean;
export declare function teevolutionDataChecksum(data: Uint8Array | readonly number[]): number;
export declare function teevolutionBuildSimplePayload(command: number): Uint8Array;
export declare function teevolutionBuildReadPayload(address: number, length: number): Uint8Array;
export declare function teevolutionBuildWritePayload(address: number, data: readonly number[]): Uint8Array;
export declare function teevolutionBuildWriteScalarPayload(address: number, value: number): Uint8Array;
export declare function teevolutionBuildOnlinePayload(enabled: boolean): Uint8Array;
/** Build SetCurrentConfig with TeevoLink's length byte and zero-based bank. */
export declare function teevolutionBuildSetCurrentProfile(profile: number): Uint8Array;
/**
 * Decode GetCurrentConfig. TeevoLink treats status 1 as “no profile switch”
 * (`supportChangeProfile = false`); only a 0–3 bank in byte 5 is usable.
 */
export declare function teevolutionDecodeCurrentProfile(response: Uint8Array | readonly number[]): number | null;
export declare function teevolutionParseReadResponse(response: Uint8Array, address: number, length: number): Uint8Array | null;
export declare function teevolutionParseBattery(response: Uint8Array): TeevolutionBattery | null;
export declare function teevolutionEncodePollingRate(rate: number): number;
export declare function teevolutionDecodePollingRate(encoded: number): number;
/**
 * PAW3950 Compx packing used by Teevolink: 50 DPI steps below 30,100, then
 * 100 DPI steps to 42,000 via dpiEx 0x11 (halve before packing).
 */
export declare function teevolutionEncodeDpi(dpi: number): Uint8Array;
export declare function teevolutionDecodeDpi(data: Uint8Array | readonly number[]): number;
export declare function teevolutionDecodeLiftOff(value: number): "Low" | "Medium" | "High" | null;
export declare function teevolutionEncodeLiftOff(liftOffDistance: "Low" | "Medium" | "High"): number;
export declare function teevolutionDecodeFirmwareVersion(label: string, response: Uint8Array): string;
export declare function teevolutionDpiOptions(profile: TeevolutionDeviceProfile): number[];
/** Converts Teevolink's 1–10 brightness slider to the byte stored in flash 0x4E. */
export declare function teevolutionEncodeDpiLightBrightness(level: number): number;
/** Mirrors Teevolink's fallback to level 5 for an unrecognised stored byte. */
export declare function teevolutionDecodeDpiLightBrightness(value: number): number;
export declare function teevolutionDecodeDpiLightMode(mode: number, state: number): TeevolutionDpiLightMode;
export declare function teevolutionEncodeSensorMode(mode: TeevolutionSensorMode): number;
export declare function teevolutionDecodeSensorModeStored(value: number): TeevolutionSensorMode;
/**
 * Mirrors Teevolink Update_MS_SensorModeDisplay for PAW3950 Terra Pro links.
 * Ultra (256) is display-only when high poll rates force corded tracking.
 */
export declare function teevolutionSensorModeUi(options: {
    storedMode: number;
    pollingRateHz: number;
    connection: "Wired" | "Wireless";
    fps20k?: boolean;
}): {
    mode: TeevolutionSensorMode;
    editable: boolean;
    storedValue: 0 | 1;
};
/**
 * Teevolink Generate_CRC for RapidSync LCD writes: last byte is
 * `(0x55 - sum(packet[0..len-2])) & 0xff`, including the report-id byte.
 */
export declare function teevolutionLcdChecksum(packet: Uint8Array | readonly number[]): number;
/**
 * 40-byte RapidSync set-time write, including report id 0x0A as byte 0.
 * DateTime layout matches Teevolink GetCurrentTimer_Tick (year big-endian,
 * Sunday = 0). WebHID sendReport uses bytes 1…39.
 */
export declare function teevolutionBuildLcdTimePacket(now: Date): Uint8Array;
//# sourceMappingURL=index.d.ts.map