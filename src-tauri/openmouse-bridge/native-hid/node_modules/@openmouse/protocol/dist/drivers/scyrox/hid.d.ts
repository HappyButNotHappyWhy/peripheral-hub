import { LamzuAtlantisHidClient } from "../lamzu-atlantis/hid.ts";
import type { LamzuAtlantisProduct } from "@openmouse/protocol/lamzu";
/**
 * Scyrox's CompX generation: the V8S mouse (wired 0x3554:0xf515) and its
 * "Turbo 8k" dongle (0x3554:0xf517). The Atlantis client does the talking —
 * same report-8 transport, same flash fields, same per-field sealing — with
 * one exception the product catalog carries: the rate bytes follow CompX's own
 * table (rateFamily "pulsar"), not Lamzu's. The dongle answered the Atlantis
 * client's exact read sequence on hardware; the wired endpoint was read
 * through the Pulsar driver's full-image sweep before this catalog existed,
 * and every field that sweep covered holds the same bytes with the seal
 * intact.
 *
 * Reads are verified on both transports (see docs/scyrox-v8s-testing.md);
 * writes inherit the Atlantis client's write-then-read-back behavior and still
 * need hardware verification one by one.
 *
 * The older V8's "SCYROX 8K Dongle" (0x3554:0xf5f7) answers the same
 * sequence; its 3950 sensor keeps the stages in the legacy fields, which the
 * catalog entry selects. Its full read and a polling-rate round trip are
 * verified (see docs/scyrox-v8-testing.md).
 */
export declare class ScyroxHidClient extends LamzuAtlantisHidClient {
    /** What the handshake answered; null until a Scyrox reply was read. */
    private identity;
    /** Set once the handshake got a reply, or has nothing to ask. */
    private identitySettled;
    /** No new handshake before this time, after one went unanswered. */
    private nextIdentifyAt;
    /** Exposed so a test can retry without waiting. */
    protected identifyRetryMs: number;
    constructor(device: HIDDevice);
    /**
     * The V8 and the V6 share product ids (the vendor tool tells them apart by
     * MID alone), so the 3950 entries ask until the mouse answers. A mouse
     * asleep behind the dongle does not answer; the next full read after
     * IDENTIFY_RETRY_MS asks again, so a silent mouse costs one timeout per
     * interval rather than one per read, and a mouse that wakes is still named.
     */
    protected identify(): Promise<void>;
    private catalogEntry;
    private identifiedModel;
    /**
     * The 3950 entries' extra writes (the lift-off stop table, angle tuning,
     * the 30 ms debounce ceiling and Restore) were tested on a V8 and a V6, so
     * they are offered once the handshake has named the mouse either model. A
     * mouse that has not answered yet gets the shared controls only. A wired
     * mouse that reports the wired 8K type gets the 8K rate list instead of the
     * 1K default.
     */
    protected product(): LamzuAtlantisProduct | undefined;
    displayName(): string;
    static isSupported(device: HIDDevice): boolean;
    /** The "20K" switch is a Scyrox-only byte, so the catalog cannot carry it. */
    protected turboModeAddress(): number | null;
    /**
     * The configurator greys out 20K until Competitive Mode (performance mode
     * here) is on, and 20K only runs under it, so the two move together.
     */
    protected linksTurboToPerformanceMode(): boolean;
}
//# sourceMappingURL=hid.d.ts.map