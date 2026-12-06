import { mountNetwork, numeric, esc } from "../network-common/view";
import { subnet, sameSubnet } from "./model";
export function mountIPv4(root: HTMLElement): () => void {
    return mountNetwork(root, "ipv4", {
        fields: [{ key: "ip", label: "IPv4アドレス", value: "192.168.1.42", text: true }, { key: "prefix", label: "プレフィックス長 /", value: "24", min: 0, max: 32 }, { key: "other", label: "比較するIPv4", value: "192.168.1.99", text: true }],
        presets: [{ label: "全体 /0", values: { prefix: "0", other: "203.0.113.42" } }, { label: "1アドレス /32", values: { prefix: "32" } }, { label: "隣のネットワーク", values: { other: "192.168.2.10" } }],
        instructions: "アドレスと / の後の長さを変え、先頭の何bitを残すか見てください。計算結果は即時に更新されます。1ステップで説明を追えます。",
        predict: "/24で最後の42はANDの後にいくつになる？", answer: "マスクの最後の8bitは0なので、最後の値は0になります。",
        observe: "太字・下線と背景が付いた先頭部分がネットワーク部。残りがホスト部です。/0と/32にも同じAND演算を使います。",
        question: "/32なら異なる2アドレスが同じネットワーク結果になる？", explanation: "なりません。32bitすべてを比較し、同じアドレスだけが一致します。",
        warning: "クラスA/B/Cから境界を自動決定しません。比較結果は指定プレフィックスでの一致であり、実際の接続性や経路設定を保証しません。",
        frames: v => {
            const p = numeric(v, "prefix", 0, 32, true), s = subnet(v.ip!, p), same = sameSubnet(v.ip!, v.other!, p);
            const bits = (label: string, b: string) => `<p>${label}</p><div class="net-bits" aria-label="${label} ${b}">${[0, 1, 2, 3].map(o => `<span class="net-octet">${[...b.slice(o * 8, o * 8 + 8)].map((x, j) => `<span class="net-bit ${o * 8 + j < p ? "network" : ""}">${x}</span>`).join("")}</span>`).join("")}</div>`;
            const html = `<p>ネットワーク部 ${p} bit ／ ホスト部 ${32 - p} bit</p>${bits("IP", s.bits)}${bits("AND マスク", s.maskBits)}${bits("AND 結果", s.networkBits)}<p>マスク：<strong>${s.mask}</strong></p><p class="net-metric">ネットワーク：${s.network}/${p}</p><p>${esc(v.other)}：${same ? "同じ" : "異なる"}プレフィックスに属します。</p>`;
            return ["32bitを確認", "マスクの1の位置を残す", "AND結果を比較"].map((title, i) => ({ title, html: `<div data-bit-step="${i}">${html}</div>` }));
        },
    }).dispose;
}
