export type EthernetMode = "bus" | "hub" | "switch";
export interface EthernetEvent {
    label: string;
    collision: boolean;
    delivered: number;
    active: readonly string[];
}
export function ethernet(mode: EthernetMode, simultaneous: boolean): EthernetEvent[] {
    const initial: EthernetEvent = { label: "A→B と B→A の送信を準備", collision: false, delivered: 0, active: [] };
    if (mode === "switch" && simultaneous)
        return [initial, { label: "別方向を同時送受信：全二重リンクで衝突なし", collision: false, delivered: 0, active: ["A", "B"] }, { label: "両方のフレームを配送", collision: false, delivered: 2, active: [] }];
    const steps: EthernetEvent[] = [initial];
    if (simultaneous)
        steps.push({ label: "同時送信で衝突を検出：両者が送信を中断", collision: true, delivered: 0, active: ["A", "B"] }, { label: "異なる待ち時間の後、再試行（教材ではAが先）", collision: false, delivered: 0, active: [] });
    steps.push({ label: "A→Bを配送", collision: false, delivered: 1, active: ["A"] }, { label: "B→Aを配送", collision: false, delivered: 2, active: ["B"] });
    return steps;
}
