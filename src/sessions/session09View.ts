import { session09Demos, session09Title, session09Path } from "./session09";
import { mountProtocol } from "../demos/protocol/view";
import { mountRfc } from "../demos/rfc/view";
import { mountPackets } from "../demos/packet-switching/view";
import { mountBandwidth } from "../demos/bandwidth/view";
import { mountLatency } from "../demos/latency/view";
import { mountEthernet } from "../demos/ethernet/view";
import { mountMac } from "../demos/mac-learning/view";
import { mountWifi } from "../demos/wifi/view";
import { mountIPv4 } from "../demos/ipv4/view";
import { mountArp } from "../demos/arp/view";
import { mountRouting } from "../demos/routing/view";
import { mountNapt } from "../demos/napt/view";
export const session09Mounts: Record<string, (root: HTMLElement) => () => void> = { protocol: mountProtocol, rfc: mountRfc, "packet-switching": mountPackets, bandwidth: mountBandwidth, latency: mountLatency, ethernet: mountEthernet, "mac-learning": mountMac, wifi: mountWifi, ipv4: mountIPv4, arp: mountArp, routing: mountRouting, napt: mountNapt };
export function renderSession09(): string {
    return `<a class="back" href="#/">← 授業一覧</a><div class="page-heading"><p class="eyebrow">Information Science A / Session 09</p><h1>${session09Title}</h1><p class="lead">共通の約束から、リンク内の配送、インターネットの中継へ。</p></div><p class="goal">予測してから動かし、結果を自分の言葉で説明しよう。</p><p>12本をどの順番からでも利用できます。対応番号は「RFC・ARP・TTL追加版」（全100枚）のスライドです。実ネットワークへの通信は行いません。</p><div class="section-heading"><h2>インタラクティブ・デモ</h2><span>12本利用可能</span></div><div class="card-grid">${session09Demos.map(d => `<a class="card available" href="${session09Path}/${d.slug}"><div class="card-top"><span class="demo-icon">${d.code}</span><span class="badge">目安 ${d.minutes}分</span></div><h2>${d.title}</h2><p>対応スライド ${d.slides}</p><p>${d.goal}</p><span class="card-link">デモを開く →</span></a>`).join("")}</div><nav class="demo-navigation" aria-label="関連する授業"><a href="#/sessions/08">第8回 · 生成AI</a><a href="#/">授業一覧</a></nav>`;
}
