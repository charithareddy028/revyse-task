import { COINS } from "~/data/coins";
import type { CryptoRate } from "~/types/crypto";

/**
 * Maps Coinbase's `rates` map (units of each currency per 1 USD) onto the coins
 * we display, deriving each coin's USD and BTC price.
 *
 * - USD price of 1 coin = 1 / rates[symbol]
 * - BTC price of 1 coin = rates["BTC"] / rates[symbol]
 *
 * Coins without a usable rate are skipped rather than rendered as NaN.
 *
 * Exported separately from the server fetch so it can be unit tested without
 * mocking the network.
 */
export function mapRates(rates: Record<string, string>): CryptoRate[] {
  const btcPerUsd = Number(rates.BTC);
  if (!btcPerUsd || Number.isNaN(btcPerUsd)) {
    throw new Error("Coinbase API response did not include a BTC rate");
  }

  return COINS.flatMap(({ symbol, name }) => {
    const unitsPerUsd = Number(rates[symbol]);

    if (!unitsPerUsd || Number.isNaN(unitsPerUsd)) {
      return [];
    }

    return [
      {
        symbol,
        name,
        usd: 1 / unitsPerUsd,
        btc: btcPerUsd / unitsPerUsd,
      },
    ];
  });
}

/**
 * Reconciles a saved card order (array of symbols) with the latest set of
 * symbols from the API: keeps existing positions, appends newly-seen symbols,
 * and drops symbols that no longer exist.
 */
export function reconcileOrder(
  savedOrder: string[],
  incomingSymbols: string[]
): string[] {
  const kept = savedOrder.filter((symbol) => incomingSymbols.includes(symbol));
  const added = incomingSymbols.filter((symbol) => !kept.includes(symbol));
  return [...kept, ...added];
}

/**
 * Returns a new array with `source` moved to the position of `target`.
 * Returns the original array unchanged if either symbol is missing.
 */
export function moveSymbol(
  order: string[],
  source: string,
  target: string
): string[] {
  if (source === target) return order;
  const next = [...order];
  const from = next.indexOf(source);
  const to = next.indexOf(target);
  if (from === -1 || to === -1) return order;
  next.splice(from, 1);
  next.splice(to, 0, source);
  return next;
}
