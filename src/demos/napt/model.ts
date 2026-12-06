import { parseIPv4 } from "../ipv4/model";
import { bounded } from "../network-common/model";
export type Protocol = "TCP" | "UDP";
export interface Mapping {
    internalIP: string;
    internalPort: number;
    externalPort: number;
    protocol: Protocol;
}
export const externalIP = "203.0.113.5", serverIP = "198.51.100.10", serverPort = 443;
export function outbound(table: readonly Mapping[], internalIP: string, internalPort: number, protocol: Protocol) {
    parseIPv4(internalIP);
    bounded(internalPort, 1, 65535, true);
    const old = table.find(m => m.internalIP === internalIP && m.internalPort === internalPort && m.protocol === protocol);
    if (old)
        return { table: [...table], mapping: old };
    let port = 40001;
    const used = new Set(table.filter(m => m.protocol === protocol).map(m => m.externalPort));
    while (used.has(port) && port <= 65535)
        port++;
    if (port > 65535)
        throw new Error("外側ポートの空きがありません。");
    const mapping = { internalIP, internalPort, externalPort: port, protocol };
    return { table: [...table, mapping], mapping };
}
/** 教材は固定の同一サーバへの接続のみ。 */
export function inbound(table: readonly Mapping[], externalPort: number, protocol: Protocol): Mapping | null {
    return table.find(m => m.externalPort === externalPort && m.protocol === protocol) ?? null;
}
