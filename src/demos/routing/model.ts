import { sameSubnet, parseIPv4 } from "../ipv4/model";
import { bounded } from "../network-common/model";
export interface RouteEntry {
    network: string;
    prefix: number;
    next: string;
}
export function longestMatch(destination: string, table: readonly RouteEntry[]): RouteEntry | null {
    parseIPv4(destination);
    return table.filter(r => sameSubnet(destination, r.network, r.prefix)).sort((a, b) => b.prefix - a.prefix)[0] ?? null;
}
export interface RouteConfig {
    ttl: number;
    failed: boolean;
    updated: boolean;
    partition: boolean;
    loop: boolean;
    destination: string;
}
export interface Hop {
    node: string;
    next: string | null;
    ttl: number;
    kind: "ready" | "forward" | "delivered" | "failed" | "expired";
    table: readonly RouteEntry[];
    selected: RouteEntry | null;
}
export function routingTable(node: string, c: RouteConfig): RouteEntry[] {
    if (node === "R1")
        return [{ network: "192.168.1.0", prefix: 24, next: "送信元" }, { network: "203.0.113.0", prefix: 24, next: c.failed && c.updated ? "R3" : "R2" }, { network: "0.0.0.0", prefix: 0, next: "R3" }];
    if (node === "R2")
        return [{ network: "203.0.113.0", prefix: 24, next: c.loop ? "R1" : "宛先" }, { network: "0.0.0.0", prefix: 0, next: "R1" }];
    return [{ network: "203.0.113.0", prefix: 24, next: "宛先" }, { network: "198.51.100.0", prefix: 24, next: "宛先" }];
}
export function routePacket(c: RouteConfig): Hop[] {
    bounded(c.ttl, 1, 255, true);
    parseIPv4(c.destination);
    if (!["203.0.113.0", "198.51.100.0"].some(n => sameSubnet(n, c.destination, 24)) || [0, 255].includes(parseIPv4(c.destination) & 255))
        throw new Error("この図の宛先は203.0.113.x または198.51.100.x（最後の値1〜254）です。送信元側のLANと特殊な配送は対象外です。");
    let ttl = c.ttl, node = "R1";
    const hops: Hop[] = [{ node: "送信元", next: "R1", ttl, kind: "ready", table: [], selected: null }];
    for (let i = 0; i < 255; i++) {
        const table = routingTable(node, c), selected = longestMatch(c.destination, table), next = selected?.next ?? null;
        ttl--;
        if (ttl === 0) {
            hops.push({ node, next: null, ttl, kind: "expired", table, selected });
            break;
        }
        const broken = !next || next === "送信元" || (c.failed && ((node === "R1" && next === "R2") || (node === "R2" && next === "R1"))) || (c.partition && node === "R3" && next === "宛先");
        hops.push({ node, next, ttl, kind: broken ? "failed" : "forward", table, selected });
        if (broken)
            break;
        if (next === "宛先") {
            hops.push({ node: next, next: null, ttl, kind: "delivered", table: [], selected: null });
            break;
        }
        node = next!;
    }
    return hops;
}
