import { defineConfig, loadEnv, type Plugin } from "vite";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { resolve, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { handleFullmartQuote, localQuoteStore } from "./server/fullmart-quotes.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));
const SKIP = new Set(["node_modules", "dist", "public", "partials", "src", "scripts", "server", "api"]);

/** every *.html under the project root becomes a page (multi-page build) */
function pages(dir = root, out: Record<string, string> = {}) {
  for (const f of readdirSync(dir)) {
    if (SKIP.has(f) || f.startsWith(".")) continue;
    const p = resolve(dir, f);
    if (statSync(p).isDirectory()) pages(p, out);
    else if (f.endsWith(".html")) out[relative(root, p).split(sep).join("/").replace(/\.html$/, "")] = p;
  }
  return out;
}

/** site.config.json flattened: {"social":{"linkedin":"x"}} → "social.linkedin" */
const cfg = JSON.parse(readFileSync(resolve(root, "site.config.json"), "utf8"));
const flat: Record<string, string> = {};
(function walk(o: Record<string, unknown>, p = "") {
  for (const [k, v] of Object.entries(o)) typeof v === "object" ? walk(v as Record<string, unknown>, p + k + ".") : (flat[p + k] = String(v));
})(cfg);

/** <!-- @include nav.html --> → contents of partials/nav.html; %%wa%% → value from site.config.json */
function includes(): Plugin {
  const inc = (html: string, depth = 0): string =>
    depth > 4 ? html : html.replace(/<!--\s*@include\s+([\w.-]+)\s*-->/g, (_, f) => inc(readFileSync(resolve(root, "partials", f), "utf8"), depth + 1));
  const tokens = (html: string) => html.replace(/%%([\w.]+)%%/g, (m, k) => flat[k] ?? m);
  // add intrinsic width/height to <img> tags (from img-dims.json) so the layout never shifts while images load
  let dims: Record<string, [number, number]> = {};
  try { dims = JSON.parse(readFileSync(resolve(root, "img-dims.json"), "utf8")); } catch { /* run scripts/img_dims.py */ }
  const sized = (html: string) =>
    html.replace(/<img\b([^>]*?)(\s*\/?)>/g, (_m, raw: string, end: string) => {
      // phones get the 800px copy (scripts/img_small.py); lazy images decode off the main thread
      const s0 = /\ssrc="\/img\/([^"]+)"/.exec(raw)?.[1];
      const w0 = s0 && dims[`/img/${s0}`]?.[0];
      let attrs = raw;
      if (w0 && !/\ssrcset=/.test(raw) && existsSync(resolve(root, "public/img/sm", s0!))) attrs += ` srcset="/img/sm/${s0} 800w, /img/${s0} ${w0}w" sizes="(max-width: 700px) 260px, 1100px"`;
      if (/loading="lazy"/.test(raw) && !/decoding=/.test(raw)) attrs += ' decoding="async"';
      const m = `<img${attrs}${end}>`;
      if (/\swidth=/.test(attrs)) return m;
      const src = /\ssrc="([^"]+)"/.exec(attrs)?.[1];
      const d = src && dims[src];
      if (!d) return m;
      const height = /\sheight="(\d+)"/.exec(attrs)?.[1];
      if (height) {
        const width = Math.round(Number(height) * d[0] / d[1]);
        return `<img${attrs} width="${width}"${end}>`;
      }
      if (/\sheight=/.test(attrs)) return m;
      return `<img${attrs} width="${d[0]}" height="${d[1]}"${end}>`;
    });
  return {
    name: "shotlin-html-includes",
    transformIndexHtml: { order: "pre", handler: (html) => sized(tokens(inc(html))) },
    handleHotUpdate({ file, server }) {
      if (file.includes(`${sep}partials${sep}`) || file.includes("/partials/")) server.ws.send({ type: "full-reload" });
    },
  };
}

function fullmartQuotes(crmEnv: Record<string, string>): Plugin {
  const localDirectory = resolve(root, ".fullmart-data");
  const handler = async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (!/^\/api\/fullmart\/quotes\/?(?:\?|$)/.test(req.url ?? "")) return next();
    await handleFullmartQuote(req, res, () => store ??= localQuoteStore(localDirectory), localDirectory, crmEnv);
  };
  let store: ReturnType<typeof localQuoteStore> | undefined;
  const demoPage = (req: IncomingMessage, _res: ServerResponse, next: () => void) => {
    if (/^\/fullmart\/demo\/[a-z0-9]+(?:-[a-z0-9]+)*\/?(?:\?|$)/.test(req.url ?? "")) req.url = "/fullmart/demo/index.html";
    next();
  };
  return {
    name: "shotlin-fullmart-quotes",
    configureServer(server) { server.middlewares.use(demoPage).use(handler); },
    configurePreviewServer(server) { server.middlewares.use(demoPage).use(handler); },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [includes(), fullmartQuotes(loadEnv(mode, root, ["FULLMART_CRM_", "FULLMART_PUBLIC_ORIGIN"]))],
  server: { fs: { deny: [".env", ".env.*", "*.{crt,pem,secret}", "**/.git/**", "**/.fullmart-data/**", "**/server/**", "**/api/**"] } },
  build: { rollupOptions: { input: pages() } },
}));
