import { expect, it } from "vitest";
import { ethernet } from "../src/demos/ethernet/model";
it("shared half duplex collides and retries while full duplex does not", () => {
    for (const mode of ["bus", "hub"] as const) {
        const r = ethernet(mode, true);
        expect(r.some(e => e.collision)).toBe(true);
        expect(r.at(-1)?.delivered).toBe(2);
    }
    expect(ethernet("switch", true).every(e => !e.collision)).toBe(true);
    expect(ethernet("switch", true).at(-1)?.delivered).toBe(2);
    expect(ethernet("bus", false).every(e => !e.collision)).toBe(true);
});
