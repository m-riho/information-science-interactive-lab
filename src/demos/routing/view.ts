import { mountNetwork, numeric, esc, table } from "../network-common/view";
import { routePacket, type RouteConfig, type Hop } from "./model";
function graph(h: Hop, c: RouteConfig): string {
    const nodes = [{ id: "送信元", x: 65, y: 160 }, { id: "R1", x: 225, y: 160 }, { id: "R2", x: 430, y: 65 }, { id: "R3", x: 430, y: 250 }, { id: "宛先", x: 640, y: 160 }];
    const edges = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]];
    return `<div class="net-scroll" tabindex="0" role="region" aria-label="ルータとリンク"><svg class="net-chart" viewBox="0 0 720 320" role="img" aria-label="送信元、R1、R2、R3、宛先の5ノード。現在${esc(h.node)}">${edges.map(([a, b]) => { const from = nodes[a!]!, to = nodes[b!]!, failed = (a === 1 && b === 2 && c.failed) || (a === 3 && b === 4 && c.partition), active = (from.id === h.node && to.id === h.next) || (to.id === h.node && from.id === h.next); return `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="${failed ? "#a11829" : active ? "var(--brand)" : "#aaa"}" data-link="${from.id}-${to.id}" data-active="${active}" stroke-width="${active ? 6 : 3}" ${failed ? 'stroke-dasharray="8 6"' : ""}/>${failed ? `<text x="${(from.x + to.x) / 2}" y="${(from.y + to.y) / 2}">× 故障</text>` : ""}`; }).join("")}${nodes.map(n => `<circle cx="${n.x}" cy="${n.y}" r="32" fill="${n.id === h.node ? "var(--brand-light)" : "white"}" stroke="var(--brand)" stroke-width="${n.id === h.node ? 4 : 2}"/><text x="${n.x}" y="${n.y + 6}" text-anchor="middle">${n.id}</text>`).join("")}</svg></div>`;
}
export function mountRouting(root: HTMLElement): () => void {
    const lesson = mountNetwork(root, "routing", {
        fields: [{ key: "destination", label: "宛先IP", value: "203.0.113.42", text: true }, { key: "ttl", label: "送信元の初期TTL", value: "8", min: 1, max: 255 }, { key: "failed", label: "R1–R2リンク", value: "no", options: [["no", "正常"], ["yes", "故障"]] }, { key: "updated", label: "経路情報", value: "no", options: [["no", "元の経路表"], ["yes", "迂回先を反映済み"]] }, { key: "partition", label: "代替リンク R3–宛先", value: "no", options: [["no", "正常"], ["yes", "故障（分断）"]] }, { key: "loop", label: "R2の経路", value: "no", options: [["no", "正常"], ["yes", "誤設定：R1へ戻す"]] }],
        presets: [{ label: "故障・更新前", values: { failed: "yes" } }, { label: "故障・迂回後", values: { failed: "yes", updated: "yes" } }, { label: "TTL=3で循環", values: { ttl: "3", loop: "yes" } }, { label: "代替経路も故障", values: { failed: "yes", updated: "yes", partition: "yes" } }, { label: "デフォルト経路", values: { destination: "198.51.100.42" } }],
        extra: '<button data-net-action="update">経路表を更新して再送準備</button>',
        instructions: "1ステップで各ルータの経路表照合と転送を追います。故障と経路表更新は別操作です。設定変更・更新ボタンは送信元から新しいパケットを準備します。",
        predict: "リンクが故障すれば、すぐ必ず迂回できる？", answer: "代替経路が動作し、その情報を経路表へ反映した場合に迂回できます。更新前の転送や網全体が分断された場合は失敗します。",
        observe: "/24の一致は/0より優先されます。TTLはルータ転送で1ずつ減り、0になれば転送せず破棄します。受信ホストでは減らしません。",
        question: "TTLが十分あれば到着は保証される？", explanation: "保証されません。TTLは循環を有限にする仕組みで、故障や混雑による損失を防ぐものではありません。",
        warning: "固定5ノード・静的な経路情報の概念モデルです。宛先は203.0.113.xまたは198.51.100.xのホスト部1〜254に限定します。実際の経路プロトコルや収束時間は再現しません。NATは省略し最終宛先IPを保持します。同じ条件のパケットは同じ経路を選びます。TTL破棄時は通常ICMP Time Exceededで通知しますが例外・制限があります。IPv6の対応する欄はHop Limitです。",
        frames: v => {
            const c: RouteConfig = { ttl: numeric(v, "ttl", 1, 255, true), destination: v.destination!, failed: v.failed === "yes", updated: v.updated === "yes", partition: v.partition === "yes", loop: v.loop === "yes" };
            const hops = routePacket(c);
            return hops.map((h, i) => ({ title: h.kind === "ready" ? "送信元からR1へ" : h.kind === "delivered" ? "宛先へ到着" : h.kind === "expired" ? `${h.node}：TTL=0、転送せず破棄` : h.kind === "failed" ? `${h.node}：経路なし・リンク故障で転送失敗` : `${h.node}：/${h.selected?.prefix}を選び${h.next}へ転送`, html: graph(h, c) + `<p>最終宛先IP <strong>${esc(c.destination)}</strong> ／ ${c.updated ? "経路更新済み" : "元の経路表"}</p><p class="net-metric">TTL ${i > 0 && h.kind !== "delivered" ? `${hops[i - 1]!.ttl} → ` : ""}${h.ttl}</p>` + table(["宛先ネットワーク", "次ホップ", "選択"], h.table.map(r => [`${r.network}/${r.prefix}`, r.next, r === h.selected ? "← 最長一致" : "—"]), `${h.node}の経路表`) + table(["順番", "処理した場所", "次ホップ", "TTL", "結果"], hops.slice(0, i + 1).map((x, j) => [j, x.node, x.next ?? "—", x.ttl, { ready: "送信準備", forward: "転送", expired: "TTL破棄", failed: "転送失敗", delivered: "受信" }[x.kind]]), "パケットの履歴") }));
        }
    });
    lesson.on("update", () => { lesson.set({ updated: "yes" }); lesson.refresh(); });
    return lesson.dispose;
}
