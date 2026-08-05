/**
 * Token information for registry and resolution
 */
export interface TokenInfo {
  /** Token symbol (e.g., "ETH", "STRK") */
  symbol: string;
  /** Contract address (hex string) */
  address: string;
  /** Token decimals (default: 18) */
  decimals?: number;
  /** Human-readable name */
  name?: string;
  /**
   * `false` when consuming apps must not accept this token as payment.
   *
   * This is an app-level policy, not a protocol fact: the token is still
   * swappable and quotable through Ekubo, and this SDK never enforces the
   * flag. It rides along here so the apps sharing this registry agree on one
   * answer instead of each keeping its own deny list. Absent = payable.
   *
   * Deliberately separate from "is it in the registry": a non-payable token
   * stays resolvable so amounts already denominated in it keep rendering
   * their symbol and decimals.
   */
  payable?: boolean;
}
