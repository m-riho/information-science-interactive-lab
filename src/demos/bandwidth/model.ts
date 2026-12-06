import { bounded } from "../network-common/model";
export function bandwidth(links: readonly [
    number,
    number,
    number
], megabytes: number, overhead: number) {
    links.forEach(n => bounded(n, 0.1, 10000));
    bounded(megabytes, 0.1, 10000);
    bounded(overhead, 0, 95);
    const limit = Math.min(...links), effective = limit * (1 - overhead / 100), megabits = megabytes * 8;
    return { limit, effective, megabits, seconds: megabits / effective };
}
