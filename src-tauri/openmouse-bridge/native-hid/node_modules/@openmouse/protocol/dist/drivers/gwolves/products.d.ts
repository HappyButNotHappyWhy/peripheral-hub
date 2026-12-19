export interface GWolvesProduct {
    model: string;
    wireless: boolean;
    /**
     * Only `verified: true` entries have been exercised against real hardware
     * by this project. Everything else would be a guess based on "probably
     * the same G-Wolves XVI:0 protocol as the HTX Ultra" and should not be
     * assumed correct until actually tested — see PROTOCOL-NOTES.md in the
     * HTX Ultra PR for how the verified entries were confirmed (live HID
     * capture while using the official web driver at mouse.fit, cross-checked
     * independently with hidapitester).
     */
    verified: boolean;
    /**
     * Which of G-Wolves' two web-driver protocol classes the model uses, from
     * the "XVI" and "IsNewProtocol" fields of its env-models.json entry:
     * - "gwolves": XVI 0, the G-Wolves report-5 protocol GWolvesHidClient
     *   speaks (HTX Ultra). Wire-compatible with the shared VGN-family
     *   reference design, but implemented independently here (see
     *   ../../gwolves/index.ts) so either side can diverge later.
     * - "xvi": XVI 1 with IsNewProtocol 0, the 64-byte feature-report protocol
     *   GWolvesXviHidClient speaks (HTX Mini 8K and most older models).
     * - "xvi-new": XVI 1 with IsNewProtocol 1. Same transport as "xvi" but
     *   polling, battery and lift-off move to profile-addressed commands,
     *   spoken by GWolvesXviNewHidClient (decoded from the vendor bundle, not
     *   yet confirmed on hardware — every setter re-reads and throws on
     *   mismatch so a wrong guess fails loudly).
     */
    protocol: "gwolves" | "xvi" | "xvi-new";
    /** Left and right buttons are magnetic switches with trigger point and rapid trigger (HTS Plus Pro). */
    magnetic?: boolean;
    /**
     * XVI models whose env-models.json "LOD" is "0.7;1;2" (the 30,000 DPI
     * sensors) rather than "1;2": Low is 0.7 mm, Medium 1 mm, High 2 mm.
     */
    shortLiftOff?: boolean;
}
export declare const GWOLVES_VENDOR_ID = 13284;
/**
 * Mouse identity behind the shared 0x3854 receiver, from the XVI=0 entries in
 * G-Wolves' https://mouse.fit/Config/env-models.json (MID is decimal).
 * This names a handshake response; it does not verify a new model's settings.
 */
export declare const GWOLVES_RECEIVER_MODELS: ReadonlyMap<number, string>;
export declare const GWOLVES_PRODUCTS: ReadonlyMap<number, GWolvesProduct>;
//# sourceMappingURL=products.d.ts.map