import { mountStepLesson } from "../../components/stepLesson";
import { session09Config, session09Demos } from "../../sessions/session09";
import "../../styles/network.css";
export const esc = (v: unknown): string => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
export const fmt = (n: number): string => n.toLocaleString("ja-JP", { maximumFractionDigits: 3 });
export interface Frame {
    title: string;
    html: string;
    onShow?: () => void;
}
export type Values = Record<string, string>;
export type ChangeReason = "initial" | "input" | "reset" | "preset" | "action";
export interface Field {
    key: string;
    label: string;
    value: string;
    options?: readonly (readonly [
        string,
        string
    ])[];
    min?: number;
    max?: number;
    step?: number;
    text?: boolean;
}
export interface NetworkLesson {
    fields: readonly Field[];
    presets: readonly {
        label: string;
        values: Values;
    }[];
    instructions: string;
    predict: string;
    answer: string;
    observe: string;
    question: string;
    explanation: string;
    warning: string;
    frames: (values: Values, reason: ChangeReason) => readonly Frame[];
    inputNote?: string;
    extra?: string;
}
export function numeric(values: Values, key: string, min: number, max: number, integer = false): number {
    const raw = values[key];
    const n = raw?.trim() ? Number(raw) : NaN;
    if (!Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n)))
        throw new Error(`${key} は ${min}〜${max}${integer ? "の整数" : ""}を入力してください。`);
    return n;
}
export function table(headers: readonly string[], rows: readonly (readonly unknown[])[], caption: string): string {
    return `<div class="net-scroll" tabindex="0" role="region" aria-label="${esc(caption)}"><table><caption>${esc(caption)}</caption><thead><tr>${headers.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
export function flow(labels: readonly string[], active = -1): string {
    return `<ol class="net-flow">${labels.map((l, i) => `<li${i === active ? ' aria-current="step"' : ''}><span class="net-node">${esc(l)}</span>${i < labels.length - 1 ? '<span aria-hidden="true"> → </span>' : ""}</li>`).join("")}</ol>`;
}
export function mountNetwork(root: HTMLElement, slug: string, spec: NetworkLesson) {
    const demo = session09Demos.find(d => d.slug === slug)!;
    const abort = new AbortController();
    const defaults = Object.fromEntries(spec.fields.map(f => [f.key, f.value]));
    const layout = mountStepLesson(root, demo, () => { set(defaults); speed.value = "900"; layout.setIntervalMs(900); refresh("reset"); }, session09Config);
    layout.instructions.textContent = spec.instructions + (spec.inputNote ?? " 入力変更時は先頭に戻って停止します。リセットで初期条件に戻ります。");
    layout.body.classList.add("net-lesson");
    layout.body.closest(".lab")?.classList.add("net-lab");
    layout.body.innerHTML = `<p class="net-meta">対応スライド ${esc(demo.slides)}（100枚版） · 目安 ${demo.minutes}分</p>
  <details class="net-question"><summary>予測してから実行：${esc(spec.predict)}</summary><p>${esc(spec.answer)}</p></details>
  <div class="net-presets" role="group" aria-label="比較プリセット"><button data-preset="-1">初期条件</button>${spec.presets.map((p, i) => `<button data-preset="${i}">${esc(p.label)}</button>`).join("")}</div>
  <div class="net-inputs">${spec.fields.map(f => `<label>${esc(f.label)}${f.options ? `<select data-field="${f.key}">${f.options.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select>` : `<input data-field="${f.key}" type="${f.text ? "text" : "number"}" ${f.text ? 'maxlength="80"' : `min="${f.min ?? 0}" max="${f.max ?? 10000}" step="${f.step ?? 1}"`}>`}</label>`).join("")}
  <label>再生速度<select data-speed><option value="1500">ゆっくり</option><option value="900" selected>標準</option><option value="300">速い</option></select></label></div>
  ${spec.extra ?? ""}<p data-error role="alert"></p><section class="net-stage" aria-label="図と計算結果"><p data-progress></p><h2 data-title></h2><div data-result></div></section>
  <section><h2>観察ポイント</h2><p>${esc(spec.observe)}</p></section><details class="net-question"><summary>確認問題：${esc(spec.question)}</summary><p>${esc(spec.explanation)}</p></details>
  <aside class="net-warning"><strong>注意：単純化したモデル</strong><p>${esc(spec.warning)}</p></aside>`;
    const get = (s: string) => layout.body.querySelector<HTMLElement>(s)!;
    const speed = layout.body.querySelector<HTMLSelectElement>("[data-speed]")!;
    const fields = Array.from(layout.body.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-field]"));
    function values(): Values { return Object.fromEntries(fields.map(f => [f.dataset.field!, f.value])); }
    function set(v: Values) { fields.forEach(f => { const value = v[f.dataset.field!]; if (value !== undefined)
        f.value = value; }); }
    function show(frames: readonly Frame[]) {
        layout.setFrames(frames.length, i => { const frame = frames[i]!; frame.onShow?.(); get("[data-progress]").textContent = `手順 ${i + 1} / ${frames.length}${i === frames.length - 1 ? " · 完了" : ""}`; get("[data-title]").textContent = frame.title; get("[data-result]").innerHTML = frame.html; layout.status.textContent = frame.title; });
    }
    function refresh(reason: ChangeReason = "action") {
        try {
            const frames = spec.frames(values(), reason);
            get("[data-error]").textContent = "";
            fields.forEach(f => f.removeAttribute("aria-invalid"));
            show(frames);
        }
        catch (error) {
            get("[data-error]").textContent = error instanceof Error ? error.message : "入力を確認してください。";
            show([{ title: "入力を確認してください", html: "<p>入力を修正すると計算を再開できます。</p>" }]);
        }
    }
    fields.forEach(f => f.addEventListener("input", () => refresh("input"), { signal: abort.signal }));
    speed.addEventListener("change", () => layout.setIntervalMs(Number(speed.value)), { signal: abort.signal });
    layout.body.addEventListener("click", e => { const button = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-preset]"); if (!button)
        return; const p = spec.presets[Number(button.dataset.preset)]; set({ ...defaults, ...p?.values }); refresh("preset"); }, { signal: abort.signal });
    set(defaults);
    refresh("initial");
    return { body: layout.body, values, set, refresh, show, on(action: string, fn: () => void) { get(`[data-net-action="${action}"]`).addEventListener("click", fn, { signal: abort.signal }); }, dispose() { abort.abort(); layout.dispose(); } };
}
