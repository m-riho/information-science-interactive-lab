import { expect, it } from "vitest";
import { packetize } from "../src/demos/packet-switching/model";
it("preserves data and calculates the shorter final packet and overhead", () => {
    const r = packetize(2500, 1000, 40, 2);
    expect(r.packets.map(p => p.user)).toEqual([0, 1, 0, 1, 0, 1]);
    expect(r.packets.map(p => p.payload)).toEqual([1000, 1000, 1000, 1000, 500, 500]);
    expect(r.dataBytes).toBe(5000);
    expect(r.headerBytes).toBe(240);
    expect(r.totalBytes).toBe(5240);
    expect(r.seconds).toBeCloseTo(5240 * 8 / 1000000);
    expect(r.packets.at(-1)?.end).toBeCloseTo(r.seconds);
});
it("rejects huge work before generating packets", () => { expect(() => packetize(10000000, 1, 40, 4)).toThrow(); expect(() => packetize(100, 0, 40, 2)).toThrow(); });
it("accepts 160 packets and rejects 161", () => { expect(packetize(160, 1, 40, 1).packets).toHaveLength(160); expect(() => packetize(161, 1, 40, 1)).toThrow(); });
