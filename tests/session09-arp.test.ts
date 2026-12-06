import { expect, it } from "vitest";
import { arp } from "../src/demos/arp/model";
it("resolves local destination but gateway for remote IP", () => {
    const local = arp("192.168.1.99", false);
    expect(local.target).toBe("192.168.1.99");
    expect(local.mac).toBe("02:1A:2B:3C:4D:99");
    const remote = arp("203.0.113.42", false);
    expect(remote.target).toBe("192.168.1.1");
    expect(remote.destination).toBe("203.0.113.42");
    expect(remote.events).toContain("request");
    expect(arp("203.0.113.42", true).events).not.toContain("request");
});
it("unknown local host gets no invented answer", () => { expect(arp("192.168.1.100", false).mac).toBeNull(); expect(arp("192.168.1.100", false).events.at(-1)).toBe("timeout"); });
it("canonicalizes pasted IPs before resolving", () => { expect(arp(" 192.168.1.99 ", false)).toEqual(arp("192.168.1.99", false)); });
it.each(["192.168.1.42 ", "192.168.1.0", "192.168.1.255", "127.0.0.1", "224.0.0.1", "169.254.1.1", "0.0.0.0", "255.255.255.255"])("explains destinations outside the lesson: %s", ip => expect(() => arp(ip, false)).toThrow());
