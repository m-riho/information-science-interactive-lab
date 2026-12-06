import { bounded } from "../network-common/model";
export interface WifiConfig {
    clients: number;
    distance: number;
    wall: boolean;
    interference: number;
    band: 2.4 | 5 | 6;
}
/** 架空の無次元指数。物理モデル・規格速度・実測ではない。 */
export function wifi(c: WifiConfig) {
    bounded(c.clients, 1, 30, true);
    bounded(c.distance, 1, 50);
    bounded(c.interference, 0, 100);
    const attenuation = c.band === 2.4 ? 1 : c.band === 5 ? 1.4 : 1.7;
    const quality = 100 / (1 + c.distance * attenuation / 12) * (c.wall ? 1 / (1 + attenuation) : 1);
    const shared = quality * (1 - .008 * c.interference), perClient = shared / c.clients;
    return { quality, shared, perClient };
}
