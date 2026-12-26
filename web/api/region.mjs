// Visitor's country from the host's edge headers (not stored). Used to show prices in the right currency.
export default function region(req, res) {
  const raw = String(req.headers["x-vercel-ip-country"] || req.headers["cf-ipcountry"] || "").toUpperCase();
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify({ country: /^[A-Z]{2}$/.test(raw) ? raw : null }));
}
