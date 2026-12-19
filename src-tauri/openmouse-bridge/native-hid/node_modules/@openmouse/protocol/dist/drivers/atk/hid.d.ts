import type { MouseStatus } from "../mouse-types.ts";
import { type AtkR1MacroStepInput, type AtkButtonAssignment } from "@openmouse/protocol/atk";
import { type AtkProduct } from "./products.ts";
type LiftOffDistance = NonNullable<MouseStatus["liftOffDistance"]>;
export declare class AtkHidClient {
    readonly canDisableSleep = false;
    readonly device: HIDDevice;
    private queue;
    /** Serializes whole read/patch/write transactions on shared EEPROM rows. */
    private rowQueue;
    private lastStatus;
    private product;
    private identified;
    private identifyAttempts;
    /** Runtime CID/MID from command 0x10, e.g. "1,8". Null until identified. */
    private cidMid;
    /** Vendor catalog entry for this USB id, resolved lazily. */
    private catalog;
    /** Whether the catalog lookup has run at least once. */
    private catalogResolved;
    /** CID/MID key the catalog entry was resolved for (null = USB id only). */
    private catalogResolvedFor;
    /** Last dongle-light mode written; no read command is known. */
    private dongleLightCache;
    constructor(device: HIDDevice);
    /**
     * Claims ATK/VXE config interfaces. The 0x55-framed transport was captured
     * on the 0xFF02:0x02 collection; the vendor HUB prefers 0xFF04:0x02 (and
     * 0xFF05:0x01 on NearLink) on the same composite device and never lists
     * 0xFF02, so the two are believed to coexist. Widening this to the vendor's
     * pages needs a collection dump to confirm the framing carries over.
     */
    static isSupported(device: HIDDevice): boolean;
    open(): Promise<void>;
    close(): Promise<void>;
    /** ATK broadcasts are undocumented; the panel falls back to polling. */
    startNotifications(): Promise<boolean>;
    displayName(): string;
    deviceBrand(): AtkProduct["brand"];
    /**
     * A wired A9 still reports a battery level, so the receiver is identified by
     * its own product string instead: "ATK Nearlink Mouse Dongle" against the
     * mouse's own "ATK A9 PLUS 2.0 NK".
     */
    isWireless(): boolean;
    /** NearLink dongles: catalog-flagged models, HUB's generic NK receiver, or a product string naming the radio. */
    private receiverDetail;
    /** VXE R1-family devices using the shared EEPROM command framing. */
    isR1(): boolean;
    maxDpi(): number;
    private isX1ProMax;
    /** A9 Plus Nearlink (CID 2, MID 83): PAW3395 under the same ATK HUB controller as the R1. */
    private isA9PlusNearlink;
    /** Lift-off stored as 1 = 1 mm and 2 = 2 mm rather than the continuous 0.7 mm scale. */
    private usesR1LiftOffCodes;
    /** ATK HUB's wired-R1 debounce and sleep lists, and straight-line correction at advanced offset 6. */
    private sharesR1Settings;
    getSleepOptions(): readonly number[];
    getDebounceMaxMs(): number;
    getDebounceOptions(): readonly number[];
    getSupportedPollingRates(): number[];
    private transportPollingRates;
    /**
     * The encoding steps by 10 DPI, then 50 above 10,000 and 100 above 30,000.
     * Models top out below 42,000; writes are confirmed by reading back.
     */
    getDpiOptions(): number[];
    readStatus(live?: boolean): Promise<MouseStatus>;
    /** Read the active R1 profile and its six button records without changing either. */
    readR1StoredConfiguration(): Promise<{
        activeProfile: number;
        buttons: NonNullable<MouseStatus["atkButtonMappings"]>;
    }>;
    /**
     * Replace one four-byte R1 button record while preserving its paired
     * neighbour. The verified 0xf58e receiver and wired SE+ transport share the
     * same EEPROM layout used by ATK HUB.
     */
    setR1ButtonAssignment(index: number, actionId: string): Promise<AtkButtonAssignment>;
    /**
     * Bind one physical button to an existing R1 macro slot. The macro slot
     * itself is left untouched, so the button editor can assign a macro the user
     * already built without uploading a second copy of it.
     */
    setR1ButtonMacroBinding(index: number, macroId: number, startType: number): Promise<AtkButtonAssignment>;
    /**
     * Write one R1 macro into a 384-byte vendor slot and bind it to the selected
     * physical button. The slot format and button-record encoding match ATK HUB
     * 3.2.29's COMPX implementation.
     */
    setR1ButtonMacro(index: number, steps: readonly AtkR1MacroStepInput[], options: {
        startType: number;
        runCount: number;
        macroId: number;
    }): Promise<void>;
    /**
     * Empties one macro slot without touching any button binding.
     *
     * The write has the same shape as an upload: the vendor's own reset leaves a
     * zero action count behind, so the event bytes that were there stay in place
     * but become unreachable. Reading the slot back reports it as empty.
     */
    clearR1ButtonMacro(macroId: number): Promise<void>;
    /** Read one stored R1 macro slot and decode its editable keyboard/wheel steps. */
    readR1ButtonMacro(macroId: number): Promise<AtkR1MacroStepInput[]>;
    /**
     * Writes one packed macro table into its slot and reads it back before the
     * caller binds anything to it.
     *
     * A slot a button already plays must not be left half written, so everything
     * this upload overwrites is captured first and put back when the readback
     * disagrees. Upload, readback and rollback share one queued task, so nothing
     * can write the slot between a chunk and the chunk that confirms it.
     */
    private writeR1MacroTable;
    /**
     * Uploads and verifies one macro table without taking the queue. Returns the
     * slot contents captured before the upload so a later binding failure can
     * restore them.
     */
    private writeR1MacroTableUnqueued;
    /** Restores a captured macro slot and verifies the whole table came back. */
    private restoreR1MacroTableUnqueued;
    /** Reads the complete stored table, including the vendor header. */
    private readR1MacroBytesUnqueued;
    /** Writes a complete table in the vendor's ten-byte chunks. */
    private writeR1MacroBytesUnqueued;
    /**
     * The vendor may normalize the constant 31-byte header, so only the payload
     * that carries the actual actions is compared after an upload.
     */
    private verifyR1MacroPayloadUnqueued;
    /**
     * Writes one four-byte button record into its EEPROM group and requires the
     * receiver to echo it back, restoring the previous group if it does not.
     */
    private writeR1ButtonRecord;
    /** Read-modify-write-verify without taking the queue; call only inside `run()`. */
    private writeR1ButtonRecordUnqueued;
    /**
     * Restores one button row only if the device still holds the row this write
     * attempted, so a concurrent writer's newer row is not overwritten.
     */
    /**
     * Refuses a write that would take Left click off the last button holding
     * it, so the mouse can always click to undo a remap. A mouse that already
     * has no Left click (set elsewhere) is not blocked from other changes.
     */
    private assertR1KeepsLeftClickUnqueued;
    private restoreR1ButtonRowIfUnchangedUnqueued;
    /** Restores one button row and requires a readback before declaring success. */
    private restoreR1ButtonRowUnqueued;
    /** Select one of the four verified R1 banks and require readback. */
    setR1ActiveProfile(profile: number): Promise<number>;
    /** Read receiver online/RF identity and pairing countdown; this never starts pairing. */
    readR1ReceiverInfo(): Promise<NonNullable<MouseStatus["atkReceiver"]>>;
    /** Start receiver pairing for one exact CID/MID; callers must poll telemetry for completion. */
    startR1ReceiverPairing(cid: number, mid: number): Promise<void>;
    /**
     * Sets the polling rate on whichever transport the mouse answers on, either
     * through the live-settings row or the EEPROM system row, and returns the
     * rate the mouse confirmed.
     */
    setPollingRate(pollingRateHz: number): Promise<number>;
    setDpi(dpi: number, dpiY?: number): Promise<number>;
    setDpiStageCount(count: number): Promise<number>;
    setActiveDpiStage(index: number): Promise<number>;
    setDpiStageValue(index: number, dpi: number): Promise<number>;
    setDpiStageColor(index: number, color: string): Promise<string>;
    setPerformanceMode(enabled: boolean): Promise<boolean>;
    setLongRangeMode(enabled: boolean): Promise<boolean>;
    /** F1 Ultimate 2.0 (CID 1, MID 8): the verified PAW3950Ultra transport. */
    private isF1Ultimate;
    /**
     * Sensor mode (@0x00b5) and anti-mistouch (system row bytes 6-7), read
     * independently so one unreadable row never hides the other.
     */
    private readF1Extras;
    /** Write one sensor mode and require readback; F1 Ultimate only. */
    setAtkSensorMode(mode: number): Promise<number>;
    /**
     * Write the anti-mistouch window (0 = off) as one scalar pair inside the
     * complete 10-byte system row; F1 Ultimate only.
     */
    setAntiMistouchMs(milliseconds: number): Promise<number>;
    /**
     * Dongle LED effect (0 off, 1 polling, 2 battery, 3 low battery). No read
     * command is known, so confirmation stays optimistic and the last write is
     * mirrored for the UI; F1 Ultimate receiver only.
     */
    setDongleLight(mode: number): Promise<number>;
    setDpiLighting(mode: number, brightness: number, speed: number): Promise<void>;
    setLiftOffDistance(value: LiftOffDistance): Promise<LiftOffDistance>;
    setLiftOffScale(code: number): Promise<number>;
    setMotionSync(enabled: boolean): Promise<boolean>;
    setRippleControl(enabled: boolean): Promise<boolean>;
    setAngleSnapping(enabled: boolean): Promise<boolean>;
    setDebounceTime(milliseconds: number): Promise<number>;
    setSleepTimeout(seconds: number): Promise<number>;
    private setAdvancedFlag;
    /** The advanced block is written whole, so read it back, patch one pair, write. */
    private writeAdvanced;
    /**
     * F58A DPI stage colours are stored as two 4-byte colour records per
     * 8-byte EEPROM group, matching the captured receiver write/echo path.
     */
    private writeR1ProMaxReceiverDpiColorGroup;
    /**
     * F58A DPI lighting uses the same complete 8-byte 0x004c row as wired.
     */
    private writeR1ProMaxReceiverDpiLighting;
    private readR1Extras;
    /**
     * ATK HUB's "Basic Mode" (0) or "ATK Shard Competitive Firmware" (1): the
     * pair at bytes 4-5 of the 0x00b5 row; null when unreadable or out of range.
     */
    private readPerformanceMode;
    private decodeR1DpiLighting;
    private readLongRangeMode;
    /**
     * F58A Performance Mode uses the same 6-byte 0x00b5 row as wired, but
     * receiver writes are enabled only after their write/echo path was captured.
     */
    private writeR1ProMaxReceiverPerformanceBlock;
    /** Wired R1s, and the A9 Plus Nearlink over its cable or NearLink receiver. */
    private writePerformanceBlock;
    private dpiAddress;
    private readDpiStage;
    private stageIndex;
    private stageCount;
    private decodePollingRate;
    private decodeLiftOffDistance;
    private supportsLiftOffScale;
    private liftOffScale;
    private decodeAngle;
    /**
     * R1 polling comes from the live-settings row at 0x0070, not the A9 system
     * block (whose first pair is a link-mode byte on this family). A stock row
     * may be unpopulated, so fall back to the receiver's ceiling when unknown.
     */
    private readPollingRate;
    private usesAtk1kReceiver;
    /**
     * The R1 applies the write through its live-settings row (OpenVXE sends it
     * fire-and-forget), so confirmation stays optimistic rather than erroring on
     * a register that may not echo what was applied.
     */
    private setR1PollingRate;
    /** The R1's lift-off levels are 1 mm and 2 mm, applied through the live-settings row. */
    private setR1LiftOffDistance;
    private setR1DebounceTime;
    private setR1AngleSnapping;
    private patch;
    private hasValidChecksum;
    private readR1CurrentProfile;
    private identify;
    /**
     * Resolves the CID/MID table entry for a connected mouse.
     *
     * The table is keyed on a namespace several models share: "2,29" is both the
     * VXE R1 SE (3554:f58f) and the ATK A9 3.0 NK (373b:1305), and "2,27" and
     * "2,32" collide the same way. An R1 entry therefore only applies on the USB
     * ids the R1 family answers on; a NearLink mouse reporting the same pair
     * keeps its own catalog identity instead of inheriting the R1 codecs.
     */
    private productForCidMid;
    /**
     * Resolve the vendor catalog entry for this device, caching per CID/MID key
     * so a later identification refreshes a USB-id-only lookup. Works without a
     * CID/MID reply, so USB-id-only devices still get their feature set.
     */
    private resolveCatalog;
    /** Vendor catalog entry for this device, or null when it is unlisted. */
    private catalogEntry;
    /** Vendor capability flags for this device; empty when unlisted. */
    private features;
    /**
     * Sensor driving DPI limits and encoding: the verified hand-built product
     * sensor wins, otherwise the catalog sensor fills in for newly covered mice.
     */
    private sensorKey;
    private usesSharedR1Transport;
    /** Only the SE/SE+ receiver family uses the selector-based 0x0070 live row. */
    private usesR1LiveSettings;
    /**
     * The 0xf58e COMPX receiver keeps the polling rate in the system row's
     * value/checksum pair (byte 0), like the Pro Max transport. Its live-settings
     * row at 0x0070 holds other settings — measured on hardware: the row read
     * `01 10 00 44` (angle snapping on) while the system row held the polling
     * code and moved its active-stage pair when the mouse's DPI-cycle button was
     * pressed — so the SE+ live-row polling path writes the wrong place here.
     */
    private usesR1SystemRowPolling;
    /** Shorthand for the 0xf58e COMPX receiver this R1 SE docks into. */
    private usesR1CompxReceiver;
    private isR1ProMax;
    /** VXE R1 Pro (Compx CID 2, MID 8), captured behind the F58A 1K dongle. */
    private isR1Pro;
    /**
     * The F58A dongle's captured write/echo protocol. The R1 Pro Max and the R1
     * Pro both pair with this dongle and ATK HUB sends them the same rows, so
     * the R1 Pro reuses the Pro Max receiver helpers for the settings that were
     * captured on it; see docs/vxe-r1-pro-testing.md for what was not.
     */
    private usesVerifiedR1ProMaxReceiverTransport;
    /**
     * Wired F58C and receiver F58A expose the same R1 Pro Max settings surface.
     * This predicate is for reads/UI only; write paths remain individually gated.
     */
    private usesR1ProMaxUiTransport;
    private usesVerifiedR1WiredTransport;
    /**
     * Command 0x12 (GetMouseVersion) reports the version as BCD, matching the
     * Endgame Gear siblings: an A9 Nearlink dongle answering 0x01 0x23 is 1.23.
     */
    private readFirmware;
    private readBattery;
    /** Reads a run of EEPROM bytes, taking the queue for the whole exchange. */
    private read;
    /** `read` without taking the queue; for callers already inside `run()`. */
    private readUnqueued;
    /** Writes a run of EEPROM bytes, taking the queue for the whole exchange. */
    private write;
    /** `write` without taking the queue; for callers already inside `run()`. */
    private writeUnqueued;
    /**
     * F58A advanced settings are written as the complete 10-byte EEPROM row.
     * Callers remain individually gated until each field is hardware-verified.
     */
    private writeR1ProMaxReceiverAdvanced;
    /**
     * The F58A vendor path writes LOD as one checksum-protected scalar pair at
     * EEPROM 0x000a and echoes the committed pair back on report 0x08.
     */
    private writeR1ProMaxReceiverLiftOffDistance;
    /**
     * ATK Hub writes F58A DPI records as an 8-byte pair of adjacent stages.
     * Preserve the neighbouring stage and require the receiver to echo the
     * complete group before the normal DPI readback confirms the active stage.
     */
    private writeR1ProMaxReceiverDpiStage;
    /**
     * The 0xf58e receiver stores DPI records in the same 8-byte adjacent-stage
     * pairs the F58A does, so a single-stage edit reads both stages and writes
     * the pair back through the plain EEPROM write.
     */
    private writeR1GroupDpiStage;
    /**
     * The verified F58A polling path writes the complete system row and echoes
     * the committed row back on report 0x08. No other receiver EEPROM writes
     * are enabled through this helper.
     *
     * It takes no queue of its own: every caller is already inside `run()` with
     * the row it is replacing in hand, and it deliberately does not call
     * `identify()`, which would send through `exchange` and queue behind the very
     * task this write is running inside. Callers identify first.
     */
    private writeR1ProMaxReceiverSystemUnqueued;
    /** Sends a report that expects no answer. */
    private send;
    /** Send a frame and resolve with the first input report the matcher accepts. */
    private exchange;
    /**
     * The receive itself, without taking the queue. Callers that are already
     * inside `run()` use this so a read-modify-write sequence keeps the device to
     * itself from the first read to the confirming read.
     */
    private exchangeUnqueued;
    private run;
    /**
     * Holds a whole read/patch/write of a shared row, so two setters patching
     * different fields cannot both read the old row and overwrite each other.
     * The task's own reads and writes still go through run(); this is a
     * separate chain, so nesting cannot deadlock.
     */
    private inRowTransaction;
}
export {};
//# sourceMappingURL=hid.d.ts.map