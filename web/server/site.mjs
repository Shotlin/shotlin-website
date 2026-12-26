import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import quotes from "../api/fullmart/quotes.mjs";
import region from "../api/region.mjs";

const root = fileURLToPath(new URL("../dist", import.meta.url));
const quotesPath = /^\/api\/fullmart\/quotes\/?$/;
const demoPath = /^\/fullmart\/demo\/[a-z0-9]+(?:-[a-z0-9]+)*\/?$/;
const contentTypes = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json", ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".wasm": "application/wasm",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf",
  ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".avif": "image/avif", ".ico": "image/x-icon", ".gif": "image/gif", ".mp4": "video/mp4",
};

const readInfo = (filename) => stat(filename).catch((error) => {
  if (error.code === "ENOENT" || error.code === "ENOTDIR") return null;
  throw error;
});

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const pathname = decodeURIComponent(url.pathname);
    if (quotesPath.test(pathname)) return await quotes(req, res);
    if (pathname === "/api/region") return region(req, res);
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405, { Allow: "GET, HEAD" }).end();

    // Page URLs have no trailing slash. Old slash links and /index.html get a permanent redirect.
    if (!pathname.startsWith("/fullmart-preview/")) {
      let clean = pathname.endsWith("/index.html") ? pathname.slice(0, -"/index.html".length) || "/" : pathname;
      if (clean.length > 1) clean = clean.replace(/\/+$/, "") || "/";
      if (clean !== pathname) return res.writeHead(308, { Location: clean + url.search }).end();
    }

    const page = demoPath.test(pathname) ? "/fullmart/demo/index.html" : pathname;
    let filename = resolve(root, "." + page);
    if (filename !== root && !filename.startsWith(root + sep)) return res.writeHead(404).end();
    let info = await readInfo(filename);
    if (info?.isDirectory()) {
      if (pathname.startsWith("/fullmart-preview") && !pathname.endsWith("/")) return res.writeHead(308, { Location: url.pathname + "/" + url.search }).end();
      filename = resolve(filename, "index.html");
      info = await readInfo(filename);
    }
    const status = info?.isFile() ? 200 : 404;
    if (status === 404) {
      filename = resolve(root, "404.html");
      info = await readInfo(filename);
      if (!info?.isFile()) return res.writeHead(404).end();
    }
    res.writeHead(status, {
      "Content-Type": contentTypes[extname(filename)] ?? "application/octet-stream",
      "Content-Length": info.size,
      "Cache-Control": status === 200 && pathname.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Frame-Options": "SAMEORIGIN",
    });
    if (req.method === "HEAD") return res.end();
    await pipeline(createReadStream(filename), res);
  } catch (error) {
    if (!res.headersSent) res.writeHead(error instanceof URIError ? 400 : 500);
    if (!res.writableEnded) res.end();
  }
}).listen(Number(process.env.PORT || 3000), "0.0.0.0", () => {
  console.log(`Shotlin website listening on port ${process.env.PORT || 3000}`);
});
