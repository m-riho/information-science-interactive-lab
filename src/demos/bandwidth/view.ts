import { mountNetwork, numeric, fmt, flow, table } from "../network-common/view";
import { bandwidth } from "./model";
export function mountBandwidth(root: HTMLElement): () => void {
    return mountNetwork(root, "bandwidth", {
        fields: [...[100, 10, 100].map((n, i) => ({ key: `link${i + 1}`, label: `リンク${i + 1} (Mbit/s)`, value: String(n), min: .1, max: 10000, step: .1 })), { key: "size", label: "ファイルサイズ (MB)", value: "8", min: .1, max: 10000, step: .1 }, { key: "overhead", label: "転送量に占める制御情報 (%)", value: "20", min: 0, max: 95 }],
        presets: [{ label: "3区間とも100", values: { link2: "100" } }, { label: "制御情報なし", values: { overhead: "0" } }, { label: "1 MBを8 Mbit/s", values: { link1: "8", link2: "8", link3: "8", size: "1", overhead: "0" } }],
        instructions: "リンク速度、ファイルサイズ、制御情報の割合を変えてください。数値は即時計算され、1ステップで計算順を確認できます。",
        predict: "両端が100 Mbit/sなら、途中が10でも100で届く？", answer: "持続する転送量の理想上限は最も遅い10 Mbit/sです。",
        observe: "制御情報の割合を増やすと、同じ回線容量でもアプリのデータを運べる量は減ります。",
        question: "8 MBは8 Mbitと同じ？", explanation: "1 byte=8 bitなので、8 MB=64 Mbitです。この教材のMは10の6乗です。",
        warning: "制御情報の割合は総転送量に対する割合です。実効値=最小リンク速度×(1−割合)。定常状態の近似で、混雑・RTT・TCP立上がり・損失・伝搬遅延は固定して無視します。実際の速度の予測ではありません。",
        frames: v => {
            const links: [
                number,
                number,
                number
            ] = [numeric(v, "link1", .1, 10000), numeric(v, "link2", .1, 10000), numeric(v, "link3", .1, 10000)], size = numeric(v, "size", .1, 10000), o = numeric(v, "overhead", 0, 95), r = bandwidth(links, size, o);
            const html = flow(["送信元", ...links.map((n, i) => `区間${i + 1} ${fmt(n)} Mbit/s`), "受信先"], links.indexOf(r.limit) + 1) + table(["計算", "結果"], [["理想ボトルネック上限", `${fmt(r.limit)} Mbit/s`], [`実効値 = ${fmt(r.limit)} × (1 − ${o}/100)`, `${fmt(r.effective)} Mbit/s`], [`${size} MB × 8`, `${fmt(r.megabits)} Mbit`]], "容量とデータ量") + `<p class="net-metric">${fmt(r.megabits)} Mbit ÷ ${fmt(r.effective)} Mbit/s = ${r.seconds < .001 ? `${fmt(r.seconds * 1000)} ms` : `${fmt(r.seconds)} 秒`}</p>`;
            return ["最も遅いリンクを探す", "制御情報の分を差し引く", "データ量を速度で割る"].map((title, i) => ({ title, html: `<div data-calc-step="${i}">${html}</div>` }));
        }
    }).dispose;
}
