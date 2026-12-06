export function rfcProcess(problem: boolean) {
    const stages = [{ stage: "draft", label: "Internet-Draft：架空の「教室メッセージ形式」を提案" }, { stage: "review", label: "公開議論・レビュー：異なる実装で検討" }];
    if (problem)
        stages.push({ stage: "issue", label: "問題発見：区切り文字を含む本文が誤読される" }, { stage: "revision", label: "改訂：本文の長さを明記する案へ" }, { stage: "re-review", label: "再レビュー：課題が解決するか確かめる" });
    stages.push({ stage: "consensus", label: "合意形成：未解決の技術的懸念を確認" }, { stage: "approval", label: "承認・編集：出版へ進む" }, { stage: "published", label: "RFC出版：文書の分類・ステータスを確認" });
    return stages;
}
export function isInternetStandard(status: string): boolean { return status === "Internet Standard"; }
export const rfcCards = [
    { number: 791, title: "IPv4", date: "1981年9月", relation: "Updated by: 1349 / 2474 / 6864。RFC 760を置換。", standard: "STD 5の一部" },
    { number: 8200, title: "IPv6", date: "2017年7月", relation: "Obsoletes: 2460。Updated by: 9673。", standard: "STD 86" },
    { number: 9293, title: "TCP", date: "2022年8月", relation: "Obsoletes: 793ほか。Updates: 1011 / 1122 / 5961。", standard: "STD 7" },
] as const;
