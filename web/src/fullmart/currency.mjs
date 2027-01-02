// One place for the dollar price list, shared by the website and the quote server.
// FullMart's rate card is in rupees. For visitors outside India it is shown in US dollars at a flat 0.013
// (₹5,000 per month = $65), so every line and total stays an exact, round-trippable amount.
export const USD_PER_INR = 0.013;
export const GST_RATE = 0.18;
export const toUsd = (inr) => Math.round(inr * USD_PER_INR * 100) / 100;

// Outside India the main stores have their own price list (catalog.international), written in rupees like the rest:
// the first store's one-time price includes POS, and each extra store costs less. Add-ons keep the same price.
export function internationalLines(lines, catalog) {
  const prices = catalog.international;
  if (!prices) return lines;
  let stores = 0;
  return lines.map((line) => catalog.modules.some(({ id }) => id === line.id)
    ? { ...line, monthly: prices.monthly, purchase: stores++ ? prices.extra : prices.first }
    : line);
}
