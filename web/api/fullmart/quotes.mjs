import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const maxFormBytes = 115000;
const forwardedHeaders = ["content-type", "content-disposition", "cache-control", "x-robots-tag", "referrer-policy"];

function fail(res, statusCode, error) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "private, no-store");
  res.end(JSON.stringify({ error }));
}

async function formBody(req) {
  if (req.body !== undefined) {
    const body = Buffer.isBuffer(req.body) || typeof req.body === "string" ? req.body : JSON.stringify(req.body);
    return Buffer.byteLength(body) <= maxFormBytes ? body : null;
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxFormBytes) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export default async function quotes(req, res) {
  const base = URL.parse(process.env.FULLMART_CRM_URL || "");
  const token = process.env.FULLMART_CRM_TOKEN;
  if (!base || base.protocol !== "https:" || base.username || base.password ||
      base.pathname !== "/api/fullmart/quotes" || !token) {
    return fail(res, 503, "The FullMart service is unavailable right now.");
  }
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return fail(res, 405, "This action is unavailable.");
  }
  if (req.method === "POST" && req.headers.origin && URL.parse(req.headers.origin)?.host !== req.headers.host) {
    return fail(res, 403, "Open the FullMart page to create an estimate.");
  }

  try {
    base.search = new URL(req.url, "http://localhost").search;
    const headers = { Authorization: `Bearer ${token}` };
    const region = req.headers["x-vercel-ip-country"];
    if (process.env.VERCEL === "1" && typeof region === "string" && /^[A-Z]{2}$/.test(region)) {
      headers["X-FullMart-Country"] = region;
    }
    let body;
    if (req.method === "POST") {
      headers["Content-Type"] = req.headers["content-type"] || "";
      body = await formBody(req);
      if (body === null) return fail(res, 413, "This setup is too large. Try a simpler logo.");
    }
    const upstream = await fetch(base, { method: req.method, headers, body, redirect: "error", signal: AbortSignal.timeout(45000) });
    if (upstream.status === 401) return fail(res, 503, "The FullMart service is unavailable right now.");
    res.statusCode = upstream.status;
    for (const name of forwardedHeaders) {
      const value = upstream.headers.get(name);
      if (value) res.setHeader(name, value);
    }
    if (!upstream.body) return res.end();
    await pipeline(Readable.fromWeb(upstream.body), res);
  } catch {
    if (res.headersSent || res.destroyed) return res.end();
    return fail(res, 503, "The FullMart service is unavailable. Please try again.");
  }
}
