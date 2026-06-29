import type { CryptoRate } from "~/types/crypto";
import { mapRates } from "~/utils/rates";

const EXCHANGE_RATES_URL =
  "https://api.coinbase.com/v2/exchange-rates?currency=USD";

interface CoinbaseExchangeRatesResponse {
  data: {
    currency: string;
    /** Map of currency code -> how many units of it equal 1 USD. */
    rates: Record<string, string>;
  };
}

/**
 * Fetches live exchange rates from Coinbase and maps them onto the coins we
 * want to display. See {@link mapRates} for the price math.
 */
export async function fetchCryptoRates(
  signal?: AbortSignal
): Promise<CryptoRate[]> {
  const response = await fetch(EXCHANGE_RATES_URL, { signal });

  if (!response.ok) {
    throw new Error(
      `Coinbase API request failed with status ${response.status}`
    );
  }

  const json = (await response.json()) as CoinbaseExchangeRatesResponse;
  return mapRates(json.data.rates);
}
