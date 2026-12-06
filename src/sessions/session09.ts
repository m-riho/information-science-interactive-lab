import type { DemoMetadata, DemoSession } from "../components/demoLayout";
export interface Session09Demo extends DemoMetadata {
    code: string;
    slides: string;
    minutes: number;
}
export const session09Path = "#/sessions/09";
export const session09Title = "ネットワークとインターネット";
const entries = [
    ["protocol", "プロトコルと共通仕様", "9–12", "データ形式・区切り・応答手順をそろえる意味を確かめる。", 4],
    ["rfc", "RFCの標準化プロセス", "13–22", "議論と改訂を追い、RFCの出版とInternet Standardを区別する。", 5],
    ["packet-switching", "データ分割とパケット交換", "23–27", "共有リンクの使い方と、ヘッダの負担を比べる。", 5],
    ["bandwidth", "帯域・スループット・ボトルネック", "28–30・36", "回線容量と実効転送量を区別し、転送時間を計算する。", 4],
    ["latency", "遅延・RTT・ジッター・損失", "31–35", "到着時刻を追い、通信品質を複数の指標で説明する。", 5],
    ["ethernet", "Ethernet：共有バス・ハブ・スイッチ", "39–46", "配線の形と通信の形を区別する。", 4],
    ["mac-learning", "スイッチのMACアドレス学習", "47–49", "送信元の学習と宛先による転送を追う。", 5],
    ["wifi", "Wi-Fiの共有・混雑・干渉", "50–52", "電波が強くても、混雑すると性能が変わる理由を考える。", 4],
    ["ipv4", "IPv4・CIDR・サブネットマスク", "59–64", "32bitのAND演算でネットワークアドレスを求める。", 5],
    ["arp", "ARP：次ホップのMACを知る", "47・59・64–66", "同じLANと外部宛てで、問い合わせる相手の違いを追う。", 5],
    ["routing", "ルーティング・経路故障・TTL", "53–57・74–80", "最長一致・経路更新・TTLによる転送と破棄を追う。", 6],
    ["napt", "ポート番号・NAPT・階層化", "68–72・81–90", "IPとポートの変換・返信・カプセル化を確かめる。", 6],
] as const;
export const session09Demos: readonly Session09Demo[] = entries.map(([slug, title, slides, goal, minutes], i) => ({ slug, title, slides, goal, minutes, code: `D${String(i + 1).padStart(2, "0")}`, description: goal, keywords: "ネットワーク・インターネット", phase: 5, ready: true }));
export const session09Config: DemoSession = { number: "09", path: session09Path, demos: session09Demos, note: "すべてブラウザ内の教材用モデルです。実ネットワークへのパケット送信・測定は行いません。" };
