import { expect, it } from "vitest";
import { bandwidth } from "../src/demos/bandwidth/model";
it("computes bottleneck, byte conversion, payload throughput and seconds", () => {
    expect(bandwidth([100, 10, 100], 8, 0)).toEqual({ limit: 10, effective: 10, megabits: 64, seconds: 6.4 });
    expect(bandwidth([100, 10, 100], 8, 20)).toMatchObject({ effective: 8, seconds: 8 });
    expect(bandwidth([8, 8, 8], 1, 0).seconds).toBe(1);
});
it("rejects zero speed and invalid overhead", () => { expect(() => bandwidth([100, 0, 100], 8, 0)).toThrow(); expect(() => bandwidth([1, 1, 1], 1, 100)).toThrow(); expect(() => bandwidth([1, 1, NaN], 1, 0)).toThrow(); });
