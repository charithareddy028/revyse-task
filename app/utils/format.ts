/** Formats a USD price with sensible precision for both large and tiny coins. */
export function formatUsd(value: number): string {
  const fractionDigits = value >= 1 ? 2 : 6;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/** Formats a BTC-denominated price. BTC itself is shown as a clean "1". */
export function formatBtc(value: number): string {
  if (value === 1) return "1 BTC";
  const digits = value >= 1 ? 4 : 8;
  return `${value.toFixed(digits)} BTC`;
}
