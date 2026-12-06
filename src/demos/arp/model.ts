import { sameSubnet, parseIPv4, formatIPv4 } from "../ipv4/model";
export type ArpEvent = "route" | "request" | "reply" | "cache" | "send" | "timeout";
export function arp(destination: string, cached: boolean) {
    destination = formatIPv4(parseIPv4(destination));
    const host = parseIPv4(destination) & 255;
    if (!["192.168.1.0", "192.168.2.0", "203.0.113.0", "198.51.100.0"].some(n => sameSubnet(n, destination, 24)) || host === 0 || host === 255 || destination === "192.168.1.42")
        throw new Error("この教材の宛先は192.168.1.x・192.168.2.x・203.0.113.x・198.51.100.xのホスト部1〜254です。自己宛て192.168.1.42と特殊な配送は対象外です。");
    const target = sameSubnet("192.168.1.42", destination, 24) ? destination : "192.168.1.1";
    const mac = target === "192.168.1.99" ? "02:1A:2B:3C:4D:99" : target === "192.168.1.1" ? "02:1A:2B:3C:4D:01" : null;
    const events: ArpEvent[] = mac === null ? ["route", "request", "timeout"] : cached ? ["route", "cache", "send"] : ["route", "request", "reply", "cache", "send"];
    return { target, mac, destination, events };
}
