import { LamzuAtlantisHidClient } from "../lamzu-atlantis/hid.ts";
import type { LamzuAtlantisProduct } from "@openmouse/protocol/lamzu";
/**
 * Zaopin's CompX generation: the wired mouse (0x3554:0xf526) and its
 * receivers (0xf524, 0xf527). The Atlantis client does the talking — same
 * report-8 transport, flash fields and sealing — and the handshake's MID and
 * connection type fill in the sensor limits and the polling ceiling. Reads and
 * the inherited write-then-read-back setters are verified with a Z1 PRO on
 * 0xf524; the wired id, the 8K receiver and the PAW3950 models are not (see
 * docs/zaopin-testing.md).
 */
export declare class ZaopinHidClient extends LamzuAtlantisHidClient {
    /** A Zaopin (CID 7) of a known MID; null until the handshake names one. */
    private identity;
    private identitySettled;
    private nextIdentifyAt;
    /** Exposed so a test can retry without waiting. */
    protected identifyRetryMs: number;
    constructor(device: HIDDevice);
    /**
     * Every product id covers several models, so the handshake always runs. A
     * receiver whose mouse is asleep or unpaired answers CID 0 / MID 0, and a
     * silent one times out; both ask again after IDENTIFY_RETRY_MS. Any other
     * reply settles it: another maker's CID or an unknown MID stays unidentified.
     */
    protected identify(): Promise<void>;
    /**
     * Before identity: the shared controls only. Once named: the sensor's DPI
     * ceiling and lift-off codes, and every CompX rate up to the type's ceiling.
     */
    protected product(): LamzuAtlantisProduct | undefined;
    displayName(): string;
    static isSupported(device: HIDDevice): boolean;
}
//# sourceMappingURL=hid.d.ts.map