import { mountNetwork, flow, esc, type Field } from "../network-common/view";
import { communicate, type Convention } from "./model";
export function mountProtocol(root: HTMLElement): () => void {
    const fields: Field[] = [];
    for (const [who, label] of [["send", "送信者"], ["receive", "受信者"]])
        fields.push({ key: who + "Format", label: label + "：データ形式", value: "decimal", options: [["decimal", "10進数"], ["hex", "16進数"]] }, { key: who + "Separator", label: label + "：区切り", value: "comma", options: [["comma", "コンマ ,"], ["pipe", "縦棒 |"]] }, { key: who + "Response", label: label + "：応答手順", value: "ack", options: [["ack", "ACKを使う"], ["none", "応答なし"]] });
    const lesson = mountNetwork(root, "protocol", {
        fields, presets: [{ label: "データ形式が不一致", values: { sendFormat: "hex" } }, { label: "区切りが不一致", values: { receiveSeparator: "pipe" } }, { label: "応答を待ち続ける", values: { receiveResponse: "none" } }],
        extra: '<button data-net-action="align">共通仕様に合わせる</button>',
        instructions: "二つの値10と15を送ります。送信者・受信者それぞれの約束を変え、1ステップで形式化、復元、応答を確認します。",
        predict: "同じ文字が届けば、意味も同じになる？", answer: "数値の基数や区切りが違えば、同じ文字でも違う値として読まれたり、読み取れなかったりします。",
        observe: "データを復元できることと、両者が通信の完了を判断できることは別です。",
        question: "共通仕様にはデータの形式だけ決めればよい？", explanation: "形式に加え、意味・送受信の順序・応答・異常時の扱いなども共有する必要があります。",
        warning: "2整数の教材用プロトコルです。TCP/IPの実装ではありません。「待ち」は不一致を示す有限の表示で、実際の無限待機は行いません。",
        frames: v => {
            const convention = (prefix: string): Convention => ({ format: v[prefix + "Format"] === "hex" ? "hex" : "decimal", separator: v[prefix + "Separator"] === "pipe" ? "pipe" : "comma", response: v[prefix + "Response"] === "none" ? "none" : "ack" });
            const s = convention("send"), r = communicate(s, convention("receive"));
            const status = { success: "通信成功：同じ値と完了手順を共有", waiting: s.response === "ack" ? "待ち状態：送信者はACK待ち、受信者は応答しない" : "手順不一致：受信者はACKを返すが送信者は想定していない", misread: "誤読：値が違う、または数値として読めない", "format-error": "形式エラー：二つのフィールドに分けられない" }[r.status];
            const titles = ["送りたい値は10と15", `送信文字列：${r.wire}`, r.restored ? `受信者の復元値：${r.restored.join(", ")}` : "受信者は元の値を復元できない", status];
            return titles.map((title, i) => ({ title, html: flow(["送信者：10と15", i >= 1 ? `通信路：${r.wire}` : "通信路", i >= 2 ? `受信者：${r.restored?.join(", ") ?? "読取不能"}` : "受信者"], Math.min(i, 2)) + `<p>${i >= 3 ? esc(status) : "両者の設定を見比べ、次の段階を予測してください。"}</p>` }));
        }
    });
    lesson.on("align", () => { const v = lesson.values(); lesson.set({ receiveFormat: v.sendFormat!, receiveSeparator: v.sendSeparator!, receiveResponse: v.sendResponse! }); lesson.refresh(); });
    return lesson.dispose;
}
