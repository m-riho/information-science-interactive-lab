import { mountNetwork, table, flow, type Frame } from "../network-common/view";
import { forward, age, type MacEntry } from "./model";
const names = ["A", "B", "C", "D"];
const mac = (s: string) => s === "broadcast" ? "FF:FF:FF:FF:FF:FF" : `02:00:00:00:00:0${names.indexOf(s) + 1}`;
export function mountMac(root: HTMLElement): () => void {
    let current: MacEntry[] = [], now = 0;
    function frame(title: string, entries: MacEntry[], time: number, ports: number[] = [], source = "A", destination = "B"): Frame {
        return { title, onShow: () => { current = entries; now = time; }, html: (ports.length ? ports.map(p => flow([`送信元${source}`, "L2スイッチ", `接続口${p} → 端末${names[p - 1]}`])).join("") : flow(["L2スイッチ：この段階の転送なし"])) + `<p>選択中：送信元 ${source} (${mac(source)}) ／ 宛先 ${destination} (${mac(destination)})</p><p>転送先接続口：${ports.length ? ports.join(", ") : "なし"} ／ 教材の時計 ${time} 秒</p>` + table(["MAC（端末）", "接続口", "最後の学習", "残り有効秒"], entries.map(e => [`${mac(e.mac)} (${e.mac})`, e.port, `${e.seen} 秒`, Math.max(0, 30 - (time - e.seen))]), "MACアドレス学習表") };
    }
    const lesson = mountNetwork(root, "mac-learning", {
        fields: [{ key: "source", label: "送信元", value: "A", options: names.map(n => [n, `端末${n}`] as const) }, { key: "destination", label: "宛先", value: "B", options: [...names.map(n => [n, `端末${n}`] as const), ["broadcast", "全端末へブロードキャスト"]] }],
        presets: [{ label: "AからCへ", values: { destination: "C" } }, { label: "ブロードキャスト", values: { destination: "broadcast" } }, { label: "BからAへ", values: { source: "B", destination: "A" } }],
        extra: '<div class="net-presets"><button data-net-action="send">選択したフレームを送る</button><button data-net-action="clear">学習表を消去</button><button data-net-action="age">30秒進める</button></div>',
        instructions: "1ステップで送信、返信、再送の順に観察します。「選択したフレームを送る」は現在の表を使い1回送信します。",
        inputNote: " 端末選択時は停止し、表と時計を維持します。初期条件・比較プリセット・リセットでは表と時計を初期化します。",
        predict: "未知の宛先へ送ると、スイッチは捨てる？", answer: "通常は受信した接続口を除く各ポートへフラッディングします。宛先以外の端末にもフレームが届き得ます。",
        observe: "学習するのは受信フレームの送信元MACと接続口です。最初から宛先の場所を知っているわけではありません。",
        question: "A→B、B→Aの後、A→Bはどこへ転送される？", explanation: "Bの送信でBの接続口を学習したため、その接続口だけへユニキャスト転送できます。",
        warning: "4端末・単一VLAN・固定接続口。30秒でエージングする教材用時計です。実機の時間設定とは異なります。同じ接続口への既知転送はフィルタします。MACは永久不変の端末IDではなく、設定変更やランダム化が可能です。",
        frames: (v, reason) => {
            const src = v.source!, dst = v.destination!, keep = reason === "input" || reason === "action", start = keep ? current : [], time = keep ? now : 0, frames = [frame(start.length ? "現在の学習表で送信を準備" : "学習表は空：まず送信元を学習する", start, time, [], src, dst)];
            let entries: MacEntry[] = start;
            const pairs = dst === "broadcast" ? [[src, dst]] : [[src, dst], [dst, src], [src, dst]];
            pairs.forEach(([s, d], i) => { const r = forward(entries, s!, d!, names.indexOf(s!) + 1, time + i + 1); entries = r.table; frames.push(frame(`${s}→${d}：${{ flood: "未知宛先フラッディング", broadcast: "ブロードキャスト", unicast: "既知宛先ユニキャスト", filter: "同じ接続口なので転送なし" }[r.kind]}`, entries, time + i + 1, r.ports, s, d)); });
            return frames;
        }
    });
    lesson.on("send", () => { const v = lesson.values(), s = v.source!, d = v.destination!, r = forward(current, s, d, names.indexOf(s) + 1, now + 1); lesson.show([frame(`${s}→${d}：${r.kind === "unicast" ? "既知宛先ユニキャスト" : r.kind === "filter" ? "転送なし" : r.kind === "broadcast" ? "ブロードキャスト" : "未知宛先フラッディング"}`, r.table, now + 1, r.ports, s, d)]); });
    lesson.on("clear", () => lesson.show([frame("学習表を消去しました", [], now, [], lesson.values().source, lesson.values().destination)]));
    lesson.on("age", () => lesson.show([frame("30秒経過：古いエントリを消去", age(current, now + 30), now + 30, [], lesson.values().source, lesson.values().destination)]));
    return lesson.dispose;
}
