import { expect, it } from "vitest";
import { forward, age, type MacEntry } from "../src/demos/mac-learning/model";
it("learns source, floods, learns reply then unicasts", () => {
    const empty: MacEntry[] = [];
    const a = forward(empty, "A", "B", 1, 0);
    expect(a.ports).toEqual([2, 3, 4]);
    expect(a.kind).toBe("flood");
    expect(a.table).toEqual([{ mac: "A", port: 1, seen: 0 }]);
    expect(empty).toEqual([]);
    const b = forward(a.table, "B", "A", 2, 1);
    expect(b.ports).toEqual([1]);
    const c = forward(b.table, "A", "B", 1, 2);
    expect(c.kind).toBe("unicast");
    expect(c.ports).toEqual([2]);
    expect(forward(c.table, "A", "broadcast", 1, 3).ports).toEqual([2, 3, 4]);
    expect(forward(c.table, "B", "A", 1, 3).ports).toEqual([]);
});
it("ages entries and relearns a moved source without mutating old state", () => {
    const a = forward([], "A", "B", 1, 0).table;
    expect(age(a, 30)).toEqual([]);
    expect(age(a, 29)).toHaveLength(1);
    const moved = forward(a, "A", "B", 3, 10);
    expect(moved.table[0]?.port).toBe(3);
    expect(a[0]?.port).toBe(1);
});
