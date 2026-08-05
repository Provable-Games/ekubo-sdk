import { describe, expect, it } from "vitest";

import {
  createTokenRegistry,
  getNonPayableTokenAddresses,
  getNonPayableTokens,
  getPayableTokens,
  isPayableToken,
  MAINNET_TOKENS,
  resolveTokenInfo,
} from "../../src/index.js";

const CASH_ADDRESS =
  "0x0498edfaf50ca5855666a700c25dd629d577eb9afccdf3b5977aec79aee55ada";

describe("payable token policy", () => {
  it("marks CASH non-payable and leaves every other registry token payable", () => {
    expect(isPayableToken("CASH")).toBe(false);
    expect(isPayableToken(CASH_ADDRESS)).toBe(false);

    for (const token of MAINNET_TOKENS) {
      if (token.symbol === "CASH") continue;
      expect(isPayableToken(token.symbol)).toBe(true);
      expect(isPayableToken(token.address)).toBe(true);
    }
  });

  it("matches an address regardless of padding or case", () => {
    const unpadded = `0x${BigInt(CASH_ADDRESS).toString(16)}`;
    expect(isPayableToken(unpadded)).toBe(false);
    expect(isPayableToken(unpadded.toUpperCase().replace("0X", "0x"))).toBe(false);
    expect(isPayableToken(`0x000${unpadded.slice(2)}`)).toBe(false);
    expect(isPayableToken("cash")).toBe(false);
  });

  it("treats tokens outside the registry as payable — it is a deny list", () => {
    expect(isPayableToken("0x1234")).toBe(true);
    expect(isPayableToken("DOGE")).toBe(true);
    expect(isPayableToken("not-an-address")).toBe(true);
    expect(isPayableToken("")).toBe(true);
  });

  it("keeps a non-payable token resolvable, so existing amounts still render", () => {
    const cash = resolveTokenInfo(CASH_ADDRESS);
    expect(cash?.symbol).toBe("CASH");
    expect(cash?.decimals).toBe(18);
  });

  it("splits the registry into payable and non-payable", () => {
    const payable = getPayableTokens().map((t) => t.symbol);
    expect(payable).not.toContain("CASH");
    expect(payable).toContain("STRK");
    expect(payable).toHaveLength(MAINNET_TOKENS.length - 1);

    expect(getNonPayableTokens().map((t) => t.symbol)).toEqual(["CASH"]);
    expect(getNonPayableTokenAddresses()).toEqual([
      `0x${BigInt(CASH_ADDRESS).toString(16)}`,
    ]);
  });

  it("honors a custom registry's own flags", () => {
    const registry = createTokenRegistry([
      { symbol: "FOO", address: "0x111", decimals: 18, payable: false },
    ]);
    expect(isPayableToken("FOO", registry)).toBe(false);
    expect(isPayableToken("0x111", registry)).toBe(false);
    // The custom registry still starts from the mainnet defaults.
    expect(isPayableToken("STRK", registry)).toBe(true);
    expect(getNonPayableTokens(registry).map((t) => t.symbol).sort()).toEqual([
      "CASH",
      "FOO",
    ]);
  });
});
