// One place for the dollar price list, shared by the website and the quote server.
// FullMart's rate card is in rupees. For visitors outside India it is shown in US dollars at a flat 0.013
// (₹5,000 per month = $65), so every line and total stays an exact, round-trippable amount.
export const USD_PER_INR = 0.013;
export const GST_RATE = 0.18;
export const toUsd = (inr) => Math.round(inr * USD_PER_INR * 100) / 100;
