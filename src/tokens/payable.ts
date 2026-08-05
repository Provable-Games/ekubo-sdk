/**
 * Payment policy for registry tokens.
 *
 * Ekubo will route a swap for anything with liquidity; whether an *app*
 * accepts a token as payment is a separate question, and one that several
 * apps sharing this registry need to answer the same way. A token marked
 * `payable: false` is still swappable, quotable and resolvable here — the
 * flag only tells consuming apps not to offer it in a "pay with" picker.
 *
 * Nothing in this SDK enforces the flag. Reading it is the consumer's job:
 *
 *   tokens.filter((t) => isPayableToken(t.address))
 */

import type { TokenInfo } from "../types/token.js";
import { normalizeAddress } from "../utils/hex.js";
import { getDefaultRegistry, TokenRegistry } from "./registry.js";

/**
 * Tokens in the registry marked non-payable, as `TokenInfo`.
 *
 * @param registry - Optional token registry (defaults to mainnet tokens)
 */
export function getNonPayableTokens(registry?: TokenRegistry): TokenInfo[] {
  const reg = registry ?? getDefaultRegistry();
  return reg.getAll().filter((t) => t.payable === false);
}

/**
 * Addresses of every non-payable token, normalized. Handy for passing to a
 * UI that filters by address without wanting the rest of the token info.
 *
 * @param registry - Optional token registry (defaults to mainnet tokens)
 */
export function getNonPayableTokenAddresses(registry?: TokenRegistry): string[] {
  return getNonPayableTokens(registry).map((t) => normalizeAddress(t.address));
}

/**
 * Whether an app may accept this token as payment.
 *
 * Accepts a symbol ("CASH", case-insensitive) or an address in any
 * representation (zero-padded or not, any case). Returns `true` for anything
 * the registry doesn't carry: this is a deny list, not an allowlist, and
 * callers routinely pay with tokens outside the registry.
 *
 * @param tokenIdentifier - Token symbol or address
 * @param registry - Optional token registry (defaults to mainnet tokens)
 */
export function isPayableToken(
  tokenIdentifier: string,
  registry?: TokenRegistry
): boolean {
  const reg = registry ?? getDefaultRegistry();
  let token: TokenInfo | undefined;
  try {
    token = tokenIdentifier.startsWith("0x")
      ? reg.getByAddress(tokenIdentifier)
      : reg.getBySymbol(tokenIdentifier);
  } catch {
    // An unparseable address can't be a registry entry, so it isn't denied.
    return true;
  }
  return token?.payable !== false;
}

/**
 * The registry's payable tokens — the list to build a "pay with" picker from.
 * Use `TokenRegistry.getAll()` when you want everything, including tokens
 * kept only so their symbol and decimals resolve.
 *
 * @param registry - Optional token registry (defaults to mainnet tokens)
 */
export function getPayableTokens(registry?: TokenRegistry): TokenInfo[] {
  const reg = registry ?? getDefaultRegistry();
  return reg.getAll().filter((t) => t.payable !== false);
}
