import { expect, it } from "vitest";
import { outbound, inbound, type Mapping } from "../src/demos/napt/model";
it("separates hosts and reverses both replies without mutating the table", () => {
    const empty: Mapping[] = [];
    const a = outbound(empty, "192.168.1.42", 50000, "TCP");
    const b = outbound(a.table, "192.168.1.43", 50000, "TCP");
    expect(empty).toEqual([]);
    expect(a.mapping.externalPort).toBe(40001);
    expect(b.mapping.externalPort).toBe(40002);
    expect(inbound(b.table, 40001, "TCP")?.internalIP).toBe("192.168.1.42");
    expect(inbound(b.table, 40002, "TCP")?.internalIP).toBe("192.168.1.43");
    expect(outbound(b.table, "192.168.1.42", 50000, "TCP").table).toHaveLength(2);
    expect(inbound(b.table, 40001, "UDP")).toBeNull();
    const udp = outbound(b.table, "192.168.1.42", 50000, "UDP");
    expect(udp.mapping.externalPort).toBe(40001);
    expect(udp.table).toHaveLength(3);
    expect(inbound(udp.table, 49999, "TCP")).toBeNull();
});
it("rejects invalid endpoints", () => { expect(() => outbound([], "999.1.1.1", 50, "TCP")).toThrow(); expect(() => outbound([], "192.168.1.42", 65536, "TCP")).toThrow(); });
