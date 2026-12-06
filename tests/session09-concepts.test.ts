import { expect, it } from "vitest";
import { communicate } from "../src/demos/protocol/model";
import { rfcProcess, isInternetStandard } from "../src/demos/rfc/model";
import { wifi } from "../src/demos/wifi/model";
it("protocol restores message only with compatible format, separator and response", () => {
    const c = { format: "decimal", separator: "comma", response: "ack" } as const;
    expect(communicate(c, c)).toMatchObject({ restored: [10, 15], status: "success", wire: "10,15" });
    expect(communicate({ ...c, format: "hex" }, c).status).toBe("misread");
    expect(communicate(c, { ...c, separator: "pipe" }).status).toBe("format-error");
    expect(communicate(c, { ...c, response: "none" }).status).toBe("waiting");
});
it("review problems cause revision and publication does not make all RFCs standards", () => {
    expect(rfcProcess(true).map(x => x.stage)).toContain("revision");
    expect(rfcProcess(false).map(x => x.stage)).not.toContain("revision");
    expect(rfcProcess(true).at(-1)?.stage).toBe("published");
    expect(isInternetStandard("Informational")).toBe(false);
    expect(isInternetStandard("Proposed Standard")).toBe(false);
    expect(isInternetStandard("Internet Standard")).toBe(true);
});
it("wifi illustrates sharing, walls and distance without promising 6GHz is faster", () => {
    const c = { clients: 1, distance: 2, wall: false, interference: 0, band: 5 } as const;
    const base = wifi(c);
    expect(wifi({ ...c, clients: 4 }).perClient).toBeCloseTo(base.perClient / 4);
    expect(wifi({ ...c, wall: true }).quality).toBeLessThan(base.quality);
    expect(wifi({ ...c, distance: 20 }).quality).toBeLessThan(base.quality);
    expect(wifi({ ...c, band: 6, wall: true }).perClient).toBeLessThan(wifi({ ...c, band: 2.4, wall: true }).perClient);
    expect(() => wifi({ ...c, clients: 0 })).toThrow();
});
