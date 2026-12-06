import { expect, it } from "vitest";
import { longestMatch, routePacket } from "../src/demos/routing/model";
it("prefers longest prefix to default", () => { expect(longestMatch("203.0.113.42", [{ network: "0.0.0.0", prefix: 0, next: "R3" }, { network: "203.0.113.0", prefix: 24, next: "R2" }])?.next).toBe("R2"); });
it("only detours with updated tables and a working alternate", () => {
    const base = { ttl: 8, failed: false, updated: false, partition: false, loop: false, destination: "203.0.113.42" };
    expect(routePacket(base).at(-1)?.kind).toBe("delivered");
    expect(routePacket({ ...base, failed: true }).at(-1)?.kind).toBe("failed");
    const detour = routePacket({ ...base, failed: true, updated: true });
    expect(detour.map(e => e.node)).toContain("R3");
    expect(detour.at(-1)?.kind).toBe("delivered");
    expect(routePacket({ ...base, failed: true, updated: true, partition: true }).at(-1)?.kind).toBe("failed");
    expect(routePacket({ ...base, ttl: 1 }).at(-1)).toMatchObject({ node: "R1", ttl: 0, kind: "expired" });
    expect(routePacket({ ...base, ttl: 3, loop: true }).at(-1)?.kind).toBe("expired");
});
it("rejects source-side or special destinations outside this graph", () => {
    const c = { ttl: 8, failed: false, updated: false, partition: false, loop: false };
    expect(() => routePacket({ ...c, destination: "192.168.1.42" })).toThrow();
    expect(() => routePacket({ ...c, destination: "224.0.0.1" })).toThrow();
});
