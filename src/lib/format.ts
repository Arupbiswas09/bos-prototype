/** Currency, always explicit about scale. `€ 186,000` in tables where the exact
 *  figure matters, `€186k` in stat tiles where the shape matters more. */
export function money(n: number, currency = "EUR") {
  const symbol = currency === "EUR" ? "€" : currency === "USD" ? "$" : currency + " ";
  return `${symbol} ${n.toLocaleString("en-US")}`;
}

export function moneyShort(n: number, currency = "EUR") {
  const symbol = currency === "EUR" ? "€" : currency === "USD" ? "$" : "";
  if (Math.abs(n) >= 1_000_000) return `${symbol}${(n / 1_000_000).toFixed(1)}m`;
  if (Math.abs(n) >= 1_000) return `${symbol}${Math.round(n / 1000)}k`;
  return `${symbol}${n}`;
}

export function percent(n: number) {
  return `${Math.round(n)}%`;
}

export function titleCase(s: string) {
  return s.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}
