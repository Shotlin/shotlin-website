import { handleFullmartQuote, liveQuoteStore } from "../../server/fullmart-quotes.mjs";

export default function quotes(req, res) {
  return handleFullmartQuote(req, res, liveQuoteStore);
}
