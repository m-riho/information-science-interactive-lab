import { mountNetwork, numeric, fmt, table } from "../network-common/view";
import { latency, rtt } from "./model";
export function mountLatency(root: HTMLElement): () => void {
    return mountNetwork(root, "latency", {
        fields: [...[['transmission', '送信遅延', 5], ['propagation', '伝搬遅延', 25], ['queue', '待ち行列遅延', 8], ['processing', '処理遅延', 2], ['jitter', '待ち行列変動の片幅 ±', 0], ['return', '復路の片道遅延', 60]].map(([key, label, value]) => ({ key: String(key), label: `${label} (ms)`, value: String(value), min: 0, max: 500 })), { key: "loss", label: "損失確率 (%)", value: "0", min: 0, max: 100 }, { key: "seed", label: "乱数seed", value: "42", min: 0, max: 4294967295 }],
        presets: [{ label: "到着がばらつく", values: { jitter: "35" } }, { label: "混雑と損失", values: { queue: "80", jitter: "60", loss: "25" } }, { label: "全パケット損失", values: { loss: "100" } }],
        instructions: "20 ms間隔で16個を送ります。1ステップで次のパケットの観測結果を追加します。seedが同じなら同じ結果になります。",
        predict: "片道40 msならRTTは必ず80 ms？", answer: "復路も40 msなら80 msですが、復路が60 msならRTTは100 msです。",
        observe: "斜線の左端が送信、右端の丸が到着。×は損失です。音声会議は遅延・ばらつき・損失に敏感。ファイル取得には転送量と欠けたデータを補う仕組みも重要です。",
        question: "損失確率25%なら16個のうち必ず4個失われる？", explanation: "いいえ。独立した確率試行なので、有限回の実現割合は25%と一致するとは限りません。",
        warning: "待ち行列遅延に一様乱数±変動幅を加え、その待ち時間だけを0以上に制限します。送信・伝搬・処理の遅延は固定です。基準RTTは変動なしの値で、実現値や平均とは異なります。規格で定義されたジッター統計ではありません。損失は独立。復路の遅延は固定し、応答処理と再送は省略します。時系列は送信番号順に観察を追加する図で、実時間の再現ではありません。",
        frames: v => {
            const c = { transmission: numeric(v, "transmission", 0, 500), propagation: numeric(v, "propagation", 0, 500), queue: numeric(v, "queue", 0, 500), processing: numeric(v, "processing", 0, 500), jitter: numeric(v, "jitter", 0, 500), loss: numeric(v, "loss", 0, 100), seed: numeric(v, "seed", 0, 4294967295, true) }, packets = latency(c), base = c.transmission + c.propagation + c.queue + c.processing, back = numeric(v, "return", 0, 500);
            const max = Math.max(400, ...packets.map(p => p.arrival ?? p.sent)), x = (ms: number) => 70 + ms / max * 600;
            return Array.from({ length: 17 }, (_, i) => {
                const shown = packets.slice(0, i), lost = shown.filter(p => p.arrival === null).length;
                const chart = `<div class="net-scroll" tabindex="0" role="region" aria-label="送信と到着の時系列"><svg class="net-chart" viewBox="0 0 730 480" role="img" aria-label="送信番号ごとの時刻。表にも同じ値を表示"><text x="70" y="22">0 ms</text><text x="560" y="22">右端 ${fmt(max)} ms</text>${shown.map((p, j) => `<text x="6" y="${50 + j * 25}">#${p.id}</text><line x1="${x(p.sent)}" y1="${45 + j * 25}" x2="${x(p.arrival ?? p.sent)}" y2="${52 + j * 25}" stroke="var(--brand)" stroke-width="3"/><circle cx="${x(p.sent)}" cy="${45 + j * 25}" r="3" fill="var(--brand)"/>${p.arrival === null ? `<text x="${x(p.sent) + 8}" y="${50 + j * 25}">× 損失</text>` : `<circle cx="${x(p.arrival)}" cy="${52 + j * 25}" r="5" fill="#156979"/>`}`).join("")}</svg></div>`;
                return { title: i === 0 ? "遅延の条件を設定" : `#${i}を観察：${packets[i - 1]!.arrival === null ? "損失" : "到着"}`, html: `<p>片道の基準 = ${c.transmission}+${c.propagation}+${c.queue}+${c.processing} = <strong>${base} ms</strong> ／ 基準RTT = ${base}+${back} = <strong>${rtt(base, back)} ms</strong></p><p>観測 ${i}個 ／ 損失 ${lost}個${i ? `（${fmt(lost / i * 100)}%）` : ""}</p>${chart}${table(["番号", "送信 ms", "到着 ms", "片道 ms", "RTT ms（復路固定）"], shown.map(p => [p.id, p.sent, p.arrival === null ? "損失" : fmt(p.arrival), p.arrival === null ? "観測なし" : fmt(p.delay), p.arrival === null ? "応答なし" : fmt(rtt(p.delay, back))]), "時刻の数値")}` };
            });
        }
    }).dispose;
}
