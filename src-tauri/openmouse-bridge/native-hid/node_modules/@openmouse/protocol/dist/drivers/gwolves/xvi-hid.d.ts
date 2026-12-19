import type { MouseStatus } from "../mouse-types.ts";
export declare function gwolvesXviFrame(length: number, commandClass: number, command: number, data?: readonly number[]): Uint8Array<ArrayBuffer>;
export declare function gwolvesXviLegacy(length: number, command: number, wireless: boolean, data?: readonly number[]): Uint8Array<ArrayBuffer>;
/** Drops the report-id byte some platforms prepend, so reply[k] lines up with request[k]. */
export declare function gwolvesXviNormalize(reply: Uint8Array): Uint8Array;
export declare class GWolvesXviHidClient {
    readonly device: HIDDevice;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    private get product();
    isWirelessPath(): boolean;
    get pollIntervalMs(): number;
    getDpiOptions(): number[];
    private get liftOffCodes();
    private get supportedPollingRates();
    open(): Promise<void>;
    close(): Promise<void>;
    readStatus(): Promise<MouseStatus>;
    setDpi(dpi: number): Promise<number>;
    setPollingRate(rate: number): Promise<number>;
    setLiftOffDistance(value: NonNullable<MouseStatus["liftOffDistance"]>): Promise<NonNullable<MouseStatus["liftOffDistance"]>>;
    getSleepOptions(): number[];
    setSleepTimeout(seconds: number): Promise<number>;
    setDebounceTime(milliseconds: number): Promise<number>;
    setMotionSync(enabled: boolean): Promise<boolean>;
    setAngleSnapping(enabled: boolean): Promise<boolean>;
    /** Rewrites the whole key table with one record changed, the way the web driver does. */
    setButtonMapping(button: string, action: string): Promise<void>;
    private decodeButtons;
    private readButtons;
    private readSleep;
    private readDebounce;
    private readFlag;
    private writeFlag;
    private optional;
    private readPollingRate;
    private readLiftOffDistance;
    private readDpiStages;
    private transact;
}
//# sourceMappingURL=xvi-hid.d.ts.map