import { expect, it } from "vitest";
import { session09Demos, session09Config } from "../src/sessions/session09";
import { parseRoute } from "../src/utils/router";
import { demoNavigation } from "../src/components/demoLayout";
it("exposes twelve independent routes and preserves older sessions", () => {
    expect(session09Demos).toHaveLength(12);
    expect(new Set(session09Demos.map(d => d.slug)).size).toBe(12);
    expect(parseRoute("#/sessions/09")).toEqual({ kind: "session09" });
    for (const d of session09Demos) {
        expect(parseRoute(`#/sessions/09/${d.slug}`)).toEqual({ kind: "demo09", slug: d.slug });
        expect(d.slides).toBeTruthy();
        expect(d.ready).toBe(true);
    }
    expect(parseRoute("#/sessions/08")).toEqual({ kind: "session08" });
    expect(parseRoute("#/sessions/03/wheel-aliasing")).toEqual({ kind: "demo", slug: "wheel-aliasing" });
    expect(demoNavigation(session09Demos[0]!, session09Config).previous).toBeUndefined();
    expect(demoNavigation(session09Demos[11]!, session09Config).next).toBeUndefined();
});
