/**
 * The cryptocurrencies we display on the dashboard.
 *
 * Coinbase's exchange-rates endpoint only returns symbols, so we keep a small
 * static map of symbol -> display name here. Add a coin by appending an entry.
 */
export const COINS: ReadonlyArray<{ symbol: string; name: string }> = [
  { symbol: "BTC", name: "Bitcoin" },
  { symbol: "ETH", name: "Ethereum" },
  { symbol: "SOL", name: "Solana" },
  { symbol: "XRP", name: "XRP" },
  { symbol: "ADA", name: "Cardano" },
  { symbol: "DOGE", name: "Dogecoin" },
  { symbol: "AVAX", name: "Avalanche" },
  { symbol: "DOT", name: "Polkadot" },
  { symbol: "LTC", name: "Litecoin" },
  { symbol: "LINK", name: "Chainlink" },
  { symbol: "MATIC", name: "Polygon" },
  { symbol: "BCH", name: "Bitcoin Cash" },
];
