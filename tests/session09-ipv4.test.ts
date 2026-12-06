import { describe, expect, it } from "vitest";
import { parseIPv4, subnet, sameSubnet } from "../src/demos/ipv4/model";
describe("IPv4 CIDR", () => {
    it("calculates unsigned AND and mask", () => {
        expect(subnet("192.168.1.42", 24)).toMatchObject({ mask: "255.255.255.0", network: "192.168.1.0" });
        expect(subnet("255.255.255.255", 32).network).toBe("255.255.255.255");
        expect(subnet("192.168.1.42", 0)).toMatchObject({ mask: "0.0.0.0", network: "0.0.0.0" });
        expect(subnet("128.0.0.1", 1).network).toBe("128.0.0.0");
    });
    it("compares using the chosen prefix", () => {
        expect(sameSubnet("192.168.1.42", "192.168.1.99", 24)).toBe(true);
        expect(sameSubnet("192.168.1.42", "192.168.2.99", 24)).toBe(false);
        expect(sameSubnet("0.0.0.0", "255.255.255.255", 0)).toBe(true);
        expect(sameSubnet("192.168.1.42", "192.168.1.43", 32)).toBe(false);
    });
    it.each(["", "1.2.3", "1.2.3.256", "-1.2.3.4", "1e2.2.3.4", "01.2.3.4", "1.2.3.4.5"])("rejects %s", value => expect(() => parseIPv4(value)).toThrow());
    it.each([-1, 33, 1.5, NaN, Infinity])("rejects prefix %s", prefix => expect(() => subnet("1.2.3.4", prefix)).toThrow());
});
