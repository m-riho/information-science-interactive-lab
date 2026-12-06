import { bounded, randomSeed } from "../network-common/model";
export interface LatencyConfig {
    transmission: number;
    propagation: number;
    queue: number;
    processing: number;
    jitter: number;
    loss: number;
    seed: number;
}
export interface Arrival {
    id: number;
    sent: number;
    delay: number;
    arrival: number | null;
}
export function rtt(forward: number, back: number): number { return bounded(forward, 0, 10000) + bounded(back, 0, 10000); }
export function latency(c: LatencyConfig): Arrival[] {
    const base = [c.transmission, c.propagation, c.queue, c.processing].reduce((sum, n) => sum + bounded(n, 0, 500), 0);
    bounded(c.jitter, 0, 500);
    bounded(c.loss, 0, 100);
    const random = randomSeed(c.seed);
    return Array.from({ length: 16 }, (_, i) => { const delay = base - c.queue + Math.max(0, c.queue + (random() * 2 - 1) * c.jitter), lost = random() < c.loss / 100, sent = i * 20; return { id: i + 1, sent, delay, arrival: lost ? null : sent + delay }; });
}
