import { mountNetwork, table, esc } from "../network-common/view";
import { ethernet, type EthernetMode } from "./model";
function diagram(mode: EthernetMode, active: readonly string[], collision: boolean): string {
    const terminals = [{ id: "A", x: 100, y: 65 }, { id: "B", x: 600, y: 65 }, { id: "C", x: 100, y: 250 }, { id: "D", x: 600, y: 250 }];
    const bus = mode === "bus" ? '<line x1="70" x2="630" y1="155" y2="155" stroke="#666" stroke-width="8"/>' : "";
    const cables = terminals.map(t => `<line x1="${t.x}" y1="${t.y}" x2="${mode === "bus" ? t.x : 350}" y2="155" stroke="${active.includes(t.id) ? "var(--brand)" : "#999"}" stroke-width="${active.includes(t.id) ? 6 : 2}"/>`).join("");
    const nodes = terminals.map(t => `<rect x="${t.x - 45}" y="${t.y - 25}" width="90" height="50" rx="6" fill="white" stroke="#444"/><text x="${t.x - 30}" y="${t.y + 5}">端末${t.id}</text>`).join("");
    const center = mode === "bus" ? "" : `<rect x="265" y="115" width="170" height="80" rx="12" fill="#eee" stroke="var(--brand)"/><text x="295" y="158">${mode === "hub" ? "共有ハブ" : "L2スイッチ"}</text>`;
    return `<div class="net-scroll" tabindex="0" role="region" aria-label="配線の図"><svg class="net-chart" viewBox="0 0 700 310" role="img" aria-label="${mode === "bus" ? "共有バス" : "スター配線"}、${collision ? "衝突" : "正常"}">${bus}${cables}${nodes}${center}<text x="225" y="290">${collision ? "× 衝突：送信を中断" : mode === "switch" ? "各リンクで送受信を同時に行う" : "一つの媒体を共有・半二重"}</text></svg></div>`;
}
export function mountEthernet(root: HTMLElement): () => void {
    return mountNetwork(root, "ethernet", {
        fields: [{ key: "mode", label: "配線と通信形態", value: "bus", options: [["bus", "10BASE5/2：共有バス"], ["hub", "10BASE-T：ハブ・共有半二重"], ["switch", "スター：スイッチ・全二重"]] }, { key: "simultaneous", label: "送信タイミング", value: "yes", options: [["yes", "AとBが同時"], ["no", "Aの後にB"]] }],
        presets: [{ label: "ハブも共有", values: { mode: "hub" } }, { label: "全二重で同時", values: { mode: "switch" } }, { label: "時間をずらす", values: { simultaneous: "no" } }],
        instructions: "接続方式と送信タイミングを選び、衝突・中断・再試行を1ステップずつ追います。",
        predict: "スター型に配線すれば、衝突はなくなる？", answer: "ハブはスター配線でも共有半二重です。このモデルでは同時送信で衝突します。",
        observe: "同じスター配線でもハブとスイッチでは通信形態が異なります。10BASE-Tが最初からスイッチ型全二重を意味したわけではありません。",
        question: "全二重リンクもCSMA/CDで衝突を避ける？", explanation: "全二重リンクではCSMA/CDの衝突制御は使いません。ただし混雑やバッファあふれまで消えるわけではありません。",
        warning: "同時送信は衝突が起こるようにした模式例。伝搬時間・jam信号・ランダムバックオフを省略し、再試行はA→Bの固定順です。全二重はAとBの双方向通信。下表は規格速度で実効値ではなく、方式は併存します。",
        frames: v => { const mode: EthernetMode = v.mode === "hub" ? "hub" : v.mode === "switch" ? "switch" : "bus"; return ethernet(mode, v.simultaneous === "yes").map(e => ({ title: e.label, html: diagram(mode, e.active, e.collision) + `<p class="net-metric">配送済み ${e.delivered} / 2 フレーム</p><p>${esc(e.label)}</p>` + table(["方式", "媒体・配線", "規格速度"], [["10BASE5 / 2", "同軸・バス", "10 Mbit/s"], ["10BASE-T", "ツイストペア・スター", "10 Mbit/s"], ["100BASE-TX", "ツイストペア", "100 Mbit/s"], ["1000BASE-T", "ツイストペア", "1 Gbit/s"], ["10GBASE-T", "ツイストペア", "10 Gbit/s"]], "Ethernetの代表例（スライド45）") })); }
    }).dispose;
}
