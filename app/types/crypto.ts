/**
 * A single cryptocurrency row rendered on the dashboard.
 */
export interface CryptoRate {
  /** Ticker symbol, e.g. "BTC". Also used as a stable id for drag & drop. */
  symbol: string;
  /** Human-friendly name, e.g. "Bitcoin". */
  name: string;
  /** Price of 1 unit of this coin in USD. */
  usd: number;
  /** Price of 1 unit of this coin denominated in BTC. */
  btc: number;
}
