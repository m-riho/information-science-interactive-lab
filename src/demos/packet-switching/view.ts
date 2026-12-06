import { mountNetwork, numeric, fmt, table, flow } from "../network-common/view";
import { packetize } from "./model";
export function mountPackets(root: HTMLElement): () => void {
    return mountNetwork(root, "packet-switching", {
        fields: [{ key: "bytes", label: "1人のデータ長 (byte)", value: "2500", min: 1, max: 100000 }, { key: "payload", label: "最大ペイロード (byte/個)", value: "1000", min: 1, max: 10000 }, { key: "header", label: "ヘッダ長 (byte/個)", value: "40", min: 0, max: 200 }, { key: "users", label: "利用者数", value: "2", min: 1, max: 4 }],
        presets: [{ label: "小さく分割", values: { payload: "250" } }, { label: "4人で共有", values: { users: "4" } }, { label: "分割なし", values: { payload: "2500" } }],
        instructions: "データを分割し、利用者A〜Dが順番に1 Mbit/sの共有リンクを使います。1ステップで1パケットの送信を完了します。",
        predict: "ペイロードを半分にするとヘッダの合計はどうなる？", answer: "通常はパケット数が増え、1個ごとに付けるヘッダの合計も増えます。端数のある最後のパケットにもヘッダが付きます。",
        observe: "利用者ごとのデータ総量は変わりません。分割を細かくすると回線を交代しやすい一方で、制御情報の割合が増えます。",
        question: "IPは失われたパケットを自分で再送する？", explanation: "IP自身は再送しません。必要に応じてTCPなど上位の仕組みが補います。",
        warning: "各利用者は同じ量を送ります。1 Mbit/sで厳密に交互送信する説明用スケジューリングで、実ネットワークの公平性保証ではありません。伝搬遅延・再送・複数リンク・MTU・フレーム間隔を省略します。最大160個。",
        frames: v => {
            const r = packetize(numeric(v, "bytes", 1, 100000, true), numeric(v, "payload", 1, 10000, true), numeric(v, "header", 0, 200, true), numeric(v, "users", 1, 4, true));
            return Array.from({ length: r.packets.length + 1 }, (_, i) => {
                const p = r.packets[i - 1], sent = r.packets.slice(0, i), wire = sent.reduce((s, p) => s + p.header + p.payload, 0);
                return { title: p ? `${String.fromCharCode(65 + p.user)}${p.sequence}の送信完了` : "分割したデータを送る準備", html: flow([p ? `利用者${String.fromCharCode(65 + p.user)}のパケット` : "利用者A〜" + String.fromCharCode(64 + Number(v.users)), "共有リンク 1 Mbit/s", "受信先"], p ? 1 : -1) + `<p class="net-metric">共有リンク 1 Mbit/s ／ 経過 ${fmt((p?.end ?? 0) * 1000)} ms</p><p>完了 ${i}/${r.packets.length}個 ・ 送信済み ${wire} byte</p><p>全データ ${r.dataBytes} byte ＋ ヘッダ ${r.headerBytes} byte = ${r.totalBytes} byte</p><p>全送信時間 ${fmt(r.seconds * 1000)} ms ／ 制御情報の割合 ${fmt(r.headerBytes / r.totalBytes * 100)}%</p><ol class="net-flow" aria-label="送信予定順">${r.packets.map((q, j) => `<li${j === i - 1 ? ' aria-current="step"' : ''}><span class="net-node">${String.fromCharCode(65 + q.user)}${q.sequence}<br>${q.payload}+${q.header} B<br>${j < i ? "送信済" : "待機"}</span></li>`).join("")}</ol>${table(["利用者", "番号", "データ byte", "ヘッダ byte", "送信完了 ms"], sent.slice(-12).map(q => [String.fromCharCode(65 + q.user), q.sequence, q.payload, q.header, fmt(q.end * 1000)]), "直近12個の送信履歴")}` };
            });
        }
    }).dispose;
}
