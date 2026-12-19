import type { MouseStatus, MouseLighting } from "../mouse-types.ts";
/** Report-3 settings client. Only accepted DPI/rate/static-colour fields are writable. */
export declare class RedgearX13HidClient {
    readonly device: HIDDevice;
    private pending;
    private opening;
    private generation;
    private readFailed;
    private rawStatus;
    private queue;
    private lastError;
    private buttons;
    constructor(device: HIDDevice);
    static isSupported(device: HIDDevice): boolean;
    getDpiOptions(): number[];
    setActiveDpiStage(stage: number): Promise<number>;
    open(): Promise<void>;
    close(): Promise<void>;
    /** Independent copy for diagnostics; includes the native report ID. */
    getRawStatusReport(): Uint8Array | null;
    readStatus(): Promise<MouseStatus>;
    private serialize;
    private transfer;
    private freshPayload;
    setDpi(dpi: number): Promise<number>;
    setPollingRate(rate: number): Promise<number>;
    setLighting(lighting: MouseLighting): Promise<void>;
    private freshButtons;
    setButtonMapping(button: string, action: string): Promise<void>;
    private writeSetting;
    private readStatusNow;
}
//# sourceMappingURL=hid.d.ts.map