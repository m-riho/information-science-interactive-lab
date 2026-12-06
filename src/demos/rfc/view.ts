import { mountNetwork, flow, esc, table } from "../network-common/view";
import { rfcProcess, isInternetStandard, rfcCards } from "./model";
export function mountRfc(root: HTMLElement): () => void {
    let quizAnswer = "";
    const lesson = mountNetwork(root, "rfc", {
        fields: [{ key: "review", label: "レビューの結果", value: "problem", options: [["problem", "問題を発見し改訂する"], ["clear", "追加の問題なし"]] }, { key: "category", label: "分類クイズ：別の公開済み文書のステータス", value: "Informational", options: [["Informational", "Informational（情報提供）"], ["Experimental", "Experimental（実験）"], ["BCP", "BCP（望ましい実践）"], ["Proposed Standard", "Proposed Standard（標準化トラック）"], ["Internet Standard", "Internet Standard（標準化トラック）"]] }],
        presets: [{ label: "問題なしで出版", values: { review: "clear" } }, { label: "Proposed Standard", values: { category: "Proposed Standard" } }, { label: "Internet Standard", values: { category: "Internet Standard" } }],
        extra: '<section class="net-question"><h2>分類クイズ</h2><p>選んだステータスの文書はInternet Standardですか？</p><button data-net-action="yes">はい</button> <button data-net-action="no">いいえ</button><p data-quiz role="status"></p></section>',
        instructions: "架空の提案がレビューと改訂を経て出版される過程を進めます。分類を変えてクイズにも答えてみてください。",
        predict: "RFC番号が付けば、すべてInternet Standard？", answer: "違います。情報提供・実験・BCP等もRFCです。標準化トラックのProposed StandardもInternet Standardとは別の段階です。",
        observe: "rough consensusは多数決だけで技術的問題を片付けることではありません。実装経験は出版前の議論にも戻されます。",
        question: "UpdatesとObsoletesは何が違う？", explanation: "Updatesは他文書を部分的に更新・補足する関係。Obsoletesは置換して旧文書とする関係です。文書番号が大きいだけで古いRFC全部を置換するわけではありません。",
        warning: "この流れは提案から出版までです。分類クイズは別の公開済み文書を扱い、この提案が直ちにInternet Standardになる意味ではありません。標準化トラックでは通常Proposed Standardから実装・運用の経験などを踏まえてInternet Standardへの昇格を検討します。IETFの正式審査を完全再現するワークフローではありません。分類・文書によって手続きは異なり、RFCにはIETF以外のストリームもあります。実装はすべての文書で形式的必須という意味ではありません。カードは2026-12-06に確認した静的情報で、自動更新しません。",
        frames: v => {
            quizAnswer = "";
            const old = root.querySelector<HTMLElement>("[data-quiz]");
            if (old)
                old.textContent = "";
            const steps = rfcProcess(v.review === "problem");
            return steps.map((s, i) => ({ title: s.label, html: flow(steps.map(s => s.stage === "published" ? "出版" : s.stage === "revision" ? "改訂" : s.stage === "review" || s.stage === "re-review" ? "レビュー" : s.stage === "draft" ? "提案" : s.stage === "issue" ? "問題発見" : s.stage === "approval" ? "承認・編集" : "合意形成"), i) + `<p>${i === steps.length - 1 ? `別の公開済み文書の分類例：<strong>${esc(v.category)}</strong>。${isInternetStandard(v.category!) ? "この選択はInternet Standardです。" : "RFC出版だけでInternet Standardにはなりません。"}` : "議論・実装から得た知見を仕様へ反映します。"}</p>` + table(["静的教材カード", "公開年月", "関係の例", "ステータス"], rfcCards.map(c => [`RFC ${c.number}：${c.title}`, c.date, c.relation, `Internet Standard / ${c.standard}`]), "実際のRFCの例") + '<p>Updates＝更新・補足 ／ Obsoletes＝置換・旧文書化</p><p>出典：<a href="https://www.rfc-editor.org/info/rfc791" target="_blank" rel="noreferrer">RFC 791</a>・<a href="https://www.rfc-editor.org/info/rfc8200" target="_blank" rel="noreferrer">RFC 8200</a>・<a href="https://www.rfc-editor.org/info/rfc9293" target="_blank" rel="noreferrer">RFC 9293</a>（外部リンク・任意）</p>' }));
        }
    });
    const answer = (yes: boolean) => { const correct = yes === isInternetStandard(lesson.values().category!); quizAnswer = correct ? "正解です。" : "もう一度分類を確認しましょう。"; lesson.body.querySelector<HTMLElement>("[data-quiz]")!.textContent = quizAnswer + " Internet Standardというステータスかどうかが判断の基準です。"; };
    lesson.on("yes", () => answer(true));
    lesson.on("no", () => answer(false));
    return lesson.dispose;
}
