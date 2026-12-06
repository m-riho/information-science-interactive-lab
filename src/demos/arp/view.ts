import { mountNetwork, table, flow, esc } from "../network-common/view";
import { arp, type ArpEvent } from "./model";
export function mountArp(root: HTMLElement): () => void {
    return mountNetwork(root, "arp", {
        fields: [{ key: "destination", label: "最終宛先IPv4", value: "192.168.1.99", text: true }, { key: "cached", label: "開始時のARPキャッシュ", value: "no", options: [["no", "空（問い合わせる）"], ["yes", "既知の次ホップを保存済み"]] }],
        presets: [{ label: "外部サーバへ", values: { destination: "203.0.113.42" } }, { label: "キャッシュを利用", values: { destination: "203.0.113.42", cached: "yes" } }, { label: "応答しないLAN端末", values: { destination: "192.168.1.100" } }],
        instructions: "PC-Aは192.168.1.42/24、ゲートウェイは192.168.1.1です。1ステップで経路判断、要求、応答、キャッシュ、フレーム送信を追います。",
        predict: "遠隔サーバへ送るとき、そのサーバのMACをARPで調べる？", answer: "手元のLANの次ホップであるゲートウェイ192.168.1.1のMACを調べます。IPの最終宛先は遠隔サーバのままです。",
        observe: "要求はLAN内へのブロードキャスト、返信は問い合わせ元へ戻ります。外部宛てでもARP要求はその外部サーバまで届きません。",
        question: "ARPキャッシュが有効なら毎回ブロードキャストする？", explanation: "保存済みの対応を利用できる場合、問い合わせを省略します。キャッシュは永久ではありません。",
        warning: "IPv4とEthernetの典型例。IPv6はARPではなくNeighbor Discoveryを使います。端末B=.99とルータ=.1だけが応答する固定LANです。他の同一LANアドレスは応答なし。自己宛て・ブロードキャスト・マルチキャスト配送は対象外です。",
        frames: v => {
            const r = arp(v.destination!, v.cached === "yes");
            const title: Record<ArpEvent, string> = { route: `次ホップは${r.target}`, request: `ARP要求：${r.target}のMACは？`, reply: `ARP応答：私のMACは${r.mac}`, cache: "次ホップの対応をキャッシュで利用", send: "Ethernetフレームを次ホップへ渡す", timeout: "応答なし：フレームは送れない" };
            return r.events.map((event, i) => {
                const saved = r.mac !== null && (v.cached === "yes" || r.events.slice(0, i + 1).includes("cache"));
                return { title: title[event], html: flow(["PC-A 192.168.1.42/24", "同じLAN：PC-B .99 / ルータ .1", "外部ネットワーク"], event === "send" ? 1 : 0) + `<p>最終宛先IP：<strong>${esc(r.destination)}</strong></p><p>ARPで調べる次ホップIP：<strong>${r.target}</strong></p>` + table(["項目", "値"], [["ARP要求のEthernet宛先", event === "request" ? "FF:FF:FF:FF:FF:FF（LAN内）" : "この段階では要求なし"], ["ARP応答の宛先", event === "reply" ? "PC-A（ユニキャスト）" : "—"], ["IPデータを運ぶフレームの宛先MAC", event === "send" ? r.mac : "まだ送信しない"], ["IPパケットの最終宛先", r.destination]], "この段階で使うアドレス") + table(["IP", "MAC"], saved ? [[r.target, r.mac]] : [], "PC-AのARPキャッシュ") };
            });
        }
    }).dispose;
}
