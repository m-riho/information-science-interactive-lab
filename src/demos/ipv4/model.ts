export function parseIPv4(value: string): number {
    const parts = value.trim().split(".");
    if (parts.length !== 4 || parts.some(p => !/^(0|[1-9]\d{0,2})$/.test(p) || Number(p) > 255))
        throw new Error("IPv4は0〜255の整数4個をドットで区切ってください（例：192.168.1.42）。先頭の余分な0は使いません。");
    return parts.reduce((n, p) => n * 256 + Number(p), 0) >>> 0;
}
export function formatIPv4(n: number): string { return [24, 16, 8, 0].map(s => (n >>> s) & 255).join("."); }
export function maskBits(prefix: number): number {
    if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32)
        throw new Error("プレフィックスは0〜32の整数です。");
    return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}
export function subnet(address: string, prefix: number) {
    const ip = parseIPv4(address), mask = maskBits(prefix), network = (ip & mask) >>> 0;
    return { ip, mask: formatIPv4(mask), network: formatIPv4(network), bits: ip.toString(2).padStart(32, "0"), maskBits: mask.toString(2).padStart(32, "0"), networkBits: network.toString(2).padStart(32, "0") };
}
export function sameSubnet(a: string, b: string, prefix: number): boolean { return subnet(a, prefix).network === subnet(b, prefix).network; }
