import { mountNetwork, numeric, table, flow, type Frame } from "../network-common/view";
import { outbound, inbound, externalIP, serverIP, type Mapping, type Protocol } from "./model";
export function mountNapt(root: HTMLElement): () => void {
    return mountNetwork(root, "napt", {
        fields: [{ key: "protocol", label: "通信の種類", value: "TCP", options: [["TCP", "TCP"], ["UDP", "UDP"], ["both", "TCPとUDPを比較"]] }, { key: "port", label: "内部2台の送信元ポート", value: "50000", min: 1, max: 65535 }, { key: "view", label: "表示", value: "napt", options: [["napt", "NAPTの往復"], ["layers", "TCPのカプセル化"]] }],
        presets: [{ label: "UDPで往復", values: { protocol: "UDP" } }, { label: "TCP/UDPで同じ番号", values: { protocol: "both" } }, { label: "包み方を見る", values: { view: "layers" } }],
        instructions: "1ステップで内部の送信、外側への変換、返信の逆変換を追います。表示を切り替えると階層ごとの包み方を確認できます。",
        predict: "内部2台が同じ50000番を使うと、返信は混ざる？", answer: "このNAPTは外側の40001と40002に分け、対応表で返信を元の端末へ戻します。",
        observe: "外向きは送信元、返信は宛先を書き換えます。TCPとUDPは別の番号空間です。",
        question: "NAPTを通すとデータが暗号化される？", explanation: "いいえ。アドレスとポートの変換です。暗号化やファイアウォールとは別の機能です。",
        warning: "固定サーバ198.51.100.10:443への教材例。UDP 443はHTTP/3などで使われますが、ここではQUICを実装しません。203.0.113.0/24と198.51.100.0/24は説明用です。外側が公開IPv4とは限らずCGN等もあります。実機の割当・有効期限・接続確立は省略します。",
        frames: v => {
            const port = numeric(v, "port", 1, 65535, true);
            if (v.view === "layers")
                return ["アプリケーションのデータ", "TCPセグメント", "IPパケット", "Ethernetフレーム"].map((title, i) => {
                    let html = '<div class="net-layer">アプリケーションのデータ</div>';
                    if (i >= 1)
                        html = `<div class="net-layer">TCPヘッダ：送信元ポート ${port} ／ 宛先443${html}</div>`;
                    if (i >= 2)
                        html = `<div class="net-layer">IPヘッダ：送信元192.168.1.42 ／ 宛先${serverIP}${html}</div>`;
                    if (i >= 3)
                        html = `<div class="net-layer">Ethernetヘッダ：このリンクの送信元MAC・次ホップMAC${html}末尾：FCS</div>`;
                    return { title, html: html + "<p>TCP例。図の大きさは実際のバイト長の比ではありません。</p>" };
                });
            let mappings: Mapping[] = [];
            const frames: Frame[] = [{ title: "内部2台から同じサーバへ", html: ["A", "B"].map(n => flow([`端末${n} :${port}`, "NAPT", `${serverIP}:443`])).join("") + "<p>まだ対応表は空です。</p>" }];
            const protocols: Protocol[] = v.protocol === "both" ? ["TCP", "UDP"] : [v.protocol === "UDP" ? "UDP" : "TCP"];
            const mapTable = () => table(["種類", "内部IP:ポート", "外側IP:ポート"], mappings.map(m => [m.protocol, `${m.internalIP}:${m.internalPort}`, `${externalIP}:${m.externalPort}`]), "NAPT対応表");
            for (const protocol of protocols)
                for (const ip of ["192.168.1.42", "192.168.1.43"]) {
                    const next = outbound(mappings, ip, port, protocol);
                    mappings = next.table;
                    frames.push({ title: `${protocol}：${ip}の送信元を変換`, html: flow([ip, "NAPT", serverIP], 1) + table(["状態", "送信元", "宛先"], [["変換前", `${ip}:${port}`, `${serverIP}:443`], ["変換後", `${externalIP}:${next.mapping.externalPort}`, `${serverIP}:443`]], "送信パケット") + mapTable() });
                }
            for (const m of mappings) {
                const back = inbound(mappings, m.externalPort, m.protocol)!;
                frames.push({ title: `${m.protocol}の返信を${back.internalIP}へ`, html: flow([serverIP, "NAPT", back.internalIP], 1) + table(["状態", "送信元", "宛先"], [["返信の変換前", `${serverIP}:443`, `${externalIP}:${m.externalPort}`], ["返信の変換後", `${serverIP}:443`, `${back.internalIP}:${back.internalPort}`]], "返信パケット") + mapTable() });
            }
            return frames;
        }
    }).dispose;
}
