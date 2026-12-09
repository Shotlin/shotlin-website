import { createHash, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { handleFullmartQuote, liveQuoteStore } from "./fullmart-quotes.mjs";

const hash = (value) => createHash("sha256").update(value).digest();
const bearer = process.env.FULLMART_GATEWAY_TOKEN;
if (!bearer || bearer.length < 32) throw new Error("Set the FullMart gateway token on the server.");
const expected = hash(`Bearer ${bearer}`);

createServer(async (req, res) => {
  if (req.url?.split("?", 1)[0] !== "/api/fullmart/quotes") {
    res.writeHead(404, { "Cache-Control": "private, no-store" }).end();
    return;
  }
  if (!timingSafeEqual(expected, hash(req.headers.authorization ?? ""))) {
    res.writeHead(401, { "Cache-Control": "private, no-store" }).end();
    return;
  }
  await handleFullmartQuote(req, res, liveQuoteStore, undefined, process.env, req.headers["x-fullmart-country"]);
}).listen(Number(process.env.FULLMART_PORT || "3182"), "127.0.0.1");
