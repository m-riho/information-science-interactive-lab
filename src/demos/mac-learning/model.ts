import { bounded } from "../network-common/model";
export interface MacEntry {
    mac: string;
    port: number;
    seen: number;
}
export function age(table: readonly MacEntry[], now: number): MacEntry[] { bounded(now, 0, 1e9); return table.filter(e => now - e.seen < 30).map(e => ({ ...e })); }
export function forward(table: readonly MacEntry[], source: string, destination: string, port: number, now: number) {
    bounded(port, 1, 4, true);
    bounded(now, 0, 1e9);
    const next = [...age(table, now).filter(e => e.mac !== source), { mac: source, port, seen: now }];
    const target = next.find(e => e.mac === destination);
    const kind = destination === "broadcast" ? "broadcast" : !target ? "flood" : target.port === port ? "filter" : "unicast";
    const ports = kind === "filter" ? [] : kind === "unicast" ? [target!.port] : [1, 2, 3, 4].filter(p => p !== port);
    return { table: next, kind, ports };
}
