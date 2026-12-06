import { expect, it } from "vitest";
import { latency, rtt } from "../src/demos/latency/model";
const config = { transmission: 5, propagation: 25, queue: 8, processing: 2, jitter: 0, loss: 0, seed: 42 };
it("distinguishes one-way delay from asymmetric RTT", () => { expect(rtt(40, 60)).toBe(100); const p = latency(config); expect(p[0]).toMatchObject({ sent: 0, arrival: 40, delay: 40 }); expect(p[1]?.arrival).toBe(60); });
it("reproduces random samples and loss extremes", () => {
    const c = { ...config, jitter: 80, loss: 30 };
    expect(latency(c)).toEqual(latency(c));
    expect(latency(c)).not.toEqual(latency({ ...c, seed: 43 }));
    expect(latency({ ...c, loss: 100 }).every(p => p.arrival === null)).toBe(true);
    expect(latency({ ...c, loss: 0 }).every(p => p.arrival !== null && p.arrival >= p.sent)).toBe(true);
});
it("rejects invalid probabilities and seeds", () => { expect(() => latency({ ...config, loss: 101 })).toThrow(); expect(() => latency({ ...config, seed: NaN })).toThrow(); });
it("queue variation cannot erase fixed transmission, propagation or processing delay", () => {
    expect(latency({ ...config, jitter: 500 }).every(p => p.delay >= 32)).toBe(true);
});
