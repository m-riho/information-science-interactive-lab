import { mountNetwork, numeric, fmt, table } from "../network-common/view";
import { wifi } from "./model";
export function mountWifi(root: HTMLElement): () => void {
    return mountNetwork(root, "wifi", {
        fields: [{ key: "clients", label: "チャネルを共有する端末数", value: "1", min: 1, max: 30 }, { key: "distance", label: "APまでの距離 (m・模式値)", value: "2", min: 1, max: 50 }, { key: "wall", label: "壁", value: "no", options: [["no", "なし"], ["yes", "あり"]] }, { key: "interference", label: "干渉源の影響 (指数0〜100)", value: "0", min: 0, max: 100 }, { key: "band", label: "周波数帯", value: "5", options: [["2.4", "2.4 GHz"], ["5", "5 GHz"], ["6", "6 GHz"]] }],
        presets: [{ label: "近いが混雑", values: { clients: "15" } }, { label: "遠く・壁あり", values: { distance: "20", wall: "yes" } }, { label: "2.4 GHz・干渉あり", values: { band: "2.4", interference: "70" } }],
        instructions: "端末数と電波環境を変えて、信号品質と1台あたりの性能指数を比べます。数値は教材用の架空指数です。",
        predict: "APのすぐそばでも遅くなることはある？", answer: "同じチャネルを多数の端末が使うと、電波が強くても1台あたりの利用できる時間が減ります。",
        observe: "信号品質と共有の影響を別々に見てください。6 GHzで常に高速になるわけではありません。",
        question: "新しいAPにすれば、旧端末も新機能を全部使える？", explanation: "端末とAPの両方の対応、利用する帯域・機能、地域の制度や環境に依存します。世代名だけでは実効速度は決まりません。",
        warning: "定性的な教育用近似です。信号品質Q=100/(1+距離×係数/12)、壁ありでQ/(1+係数)。係数は2.4/5/6 GHzに1/1.4/1.7を仮置き。共有指数=Q×(1−0.008×干渉指数)、1台あたり=共有指数/端末数。Mbit/s・dBm・規格上限・実測値ではありません。全端末は同条件で均等共有、チャネル幅等は固定・省略します。",
        frames: v => {
            const c = { clients: numeric(v, "clients", 1, 30, true), distance: numeric(v, "distance", 1, 50), wall: v.wall === "yes", interference: numeric(v, "interference", 0, 100), band: v.band === "2.4" ? 2.4 as const : v.band === "6" ? 6 as const : 5 as const }, r = wifi(c);
            const metrics = [["信号品質指数", r.quality], ["干渉を差し引いた共有指数", r.shared], ["1台あたりの性能指数", r.perClient]] as const;
            const html = metrics.map(([l, n]) => `<p>${l}：<strong>${fmt(n)}</strong> / 100</p><meter min="0" max="100" value="${n}" aria-label="${l}" style="width:100%;height:30px"></meter>`).join("") + table(["説明カード", "位置付け"], [["Wi-Fi 6 / 802.11ax", "2.4 / 5 GHzで効率を高める"], ["Wi-Fi 6E", "802.11axの6 GHz利用への拡張"], ["Wi-Fi 7 / 802.11be", "複数リンク利用などを改良。対応機器・地域による"]], "世代の特徴（指数の計算とは別）");
            return ["距離と壁による信号品質", "干渉による変化", "端末同士のチャネル共有"].map((title, i) => ({ title, html: `<div data-wifi-step="${i}">${html}</div>` }));
        }
    }).dispose;
}
