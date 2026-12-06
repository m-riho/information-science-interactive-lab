export function bounded(n: number, min: number, max: number, integer = false): number {
    if (!Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n)))
        throw new Error(`${min}〜${max}${integer ? "の整数" : ""}を指定してください。`);
    return n;
}
/** 再現用LCG。暗号・ネットワーク測定には使用しない。 */
export function randomSeed(seed: number): () => number {
    let state = bounded(seed, 0, 0xffffffff, true) >>> 0;
    return () => { state = (Math.imul(1664525, state) + 1013904223) >>> 0; return state / 4294967296; };
}
