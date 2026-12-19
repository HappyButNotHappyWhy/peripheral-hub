import type { KeychronReceiverStatus, MouseLighting } from "../mouse-types.ts";
export declare function isKeychronConfigurableReceiver(device: HIDDevice): boolean;
type Query = (reportId: number, length: number, payload: number[], match: (bytes: Uint8Array) => boolean) => Promise<Uint8Array>;
type Send = (reportId: number, packet: Uint8Array) => Promise<void>;
/** Receiver controls share the mouse's transport queue, but use bridge_config commands. */
export declare class KeychronReceiverControls {
    private readonly query;
    private readonly sendWithoutReply;
    constructor(query: Query, sendWithoutReply: Send);
    readStatus(): Promise<KeychronReceiverStatus>;
    private readReceiverButton;
    setButtonMapping(button: string, action: string): Promise<void>;
    private readReceiverLighting;
    setLighting(lighting: MouseLighting): Promise<MouseLighting>;
}
export {};
//# sourceMappingURL=receiver-hid.d.ts.map