import { bounded } from "../network-common/model";
export interface Packet {
    user: number;
    sequence: number;
    payload: number;
    header: number;
    start: number;
    end: number;
}
export function packetize(bytes: number, payload: number, header: number, users: number) {
    bounded(bytes, 1, 100000, true);
    bounded(payload, 1, 10000, true);
    bounded(header, 0, 200, true);
    bounded(users, 1, 4, true);
    const count = Math.ceil(bytes / payload);
    if (count * users > 160)
        throw new Error("表示は合計160パケットまでです。データ長を減らすかペイロードを大きくしてください。");
    const packets: Packet[] = [];
    let time = 0;
    for (let sequence = 1; sequence <= count; sequence++)
        for (let user = 0; user < users; user++) {
            const size = Math.min(payload, bytes - (sequence - 1) * payload), end = time + (size + header) * 8 / 1e6;
            packets.push({ user, sequence, payload: size, header, start: time, end });
            time = end;
        }
    const dataBytes = bytes * users, headerBytes = packets.length * header;
    return { packets, dataBytes, headerBytes, totalBytes: dataBytes + headerBytes, seconds: time };
}
