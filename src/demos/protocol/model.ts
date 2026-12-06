export interface Convention {
    format: "decimal" | "hex";
    separator: "comma" | "pipe";
    response: "ack" | "none";
}
export function communicate(sender: Convention, receiver: Convention) {
    const original = [10, 15], delimiter = (c: Convention) => c.separator === "comma" ? "," : "|";
    const wire = original.map(n => n.toString(sender.format === "hex" ? 16 : 10).toUpperCase()).join(delimiter(sender));
    const parts = wire.split(delimiter(receiver));
    if (parts.length !== 2)
        return { wire, restored: null, status: "format-error" as const };
    const restored = parts.map(s => receiver.format === "hex" && /^[0-9A-F]+$/.test(s) ? parseInt(s, 16) : receiver.format === "decimal" && /^\d+$/.test(s) ? Number(s) : NaN);
    if (restored.some((n, i) => n !== original[i]))
        return { wire, restored: restored.every(Number.isFinite) ? restored : null, status: "misread" as const };
    return { wire, restored, status: sender.response !== receiver.response ? "waiting" as const : "success" as const };
}
