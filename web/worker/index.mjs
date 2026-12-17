// Cloudflare-style Worker: serves the built site (dist) and proxies the FullMart API to the CRM.
const maxFormBytes = 115000;
const forwardedHeaders = ["content-type", "content-disposition", "cache-control", "x-robots-tag", "referrer-policy"];
const demoPath = /^\/fullmart\/demo\/[a-z0-9]+(?:-[a-z0-9]+)*\/?$/;
const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Content-Security-Policy": "frame-ancestors 'self'",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

// --- Protection for the FullMart live preview (engine, app code and artwork) -----------------------------
// Real visitors only ever load it from inside shotlin pages. Direct downloads, other websites embedding it,
// and common scraper / AI-crawler clients get a 403. Browsers send Sec-Fetch-Site on every request; very old
// ones fall back to the Referer check. Determined people with a real browser can still copy what they see.
const blockedClients = /(gptbot|chatgpt-user|oai-searchbot|claudebot|claude-user|claude-searchbot|anthropic-ai|ccbot|perplexitybot|perplexity-user|bytespider|amazonbot|applebot-extended|diffbot|imagesiftbot|omgili|cohere-ai|meta-externalagent|facebookbot|petalbot|dataforseobot|semrushbot|ahrefsbot|mj12bot|scrapy|python-requests|python-urllib|aiohttp|httpx|go-http-client|okhttp|libwww|curl\/|wget\/|node-fetch|axios|undici|headlesschrome|phantomjs|puppeteer|playwright|selenium)/i;
const previewPath = /^\/(fullmart-preview\/|img\/fullmart\/app\/)/;

function previewAllowed(request, url) {
  if (blockedClients.test(request.headers.get("user-agent") || "")) return false;
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const referer = URL.parse(request.headers.get("referer") || "");
  return referer?.host === url.host;
}

const denied = () => new Response("Forbidden", {
  status: 403,
  headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, noarchive", ...securityHeaders },
});

const fail = (status, error) => Response.json({ error }, {
  status,
  headers: { "Cache-Control": "private, no-store", ...securityHeaders },
});

async function quotes(request, env) {
  const base = URL.parse(env.FULLMART_CRM_URL || "");
  const token = env.FULLMART_CRM_TOKEN;
  if (!base || base.protocol !== "https:" || base.username || base.password ||
      base.pathname !== "/api/fullmart/quotes" || !token) {
    return fail(503, "The FullMart service is unavailable right now.");
  }
  if (request.method !== "GET" && request.method !== "POST") {
    return new Response(JSON.stringify({ error: "This action is unavailable." }), {
      status: 405,
      headers: { Allow: "GET, POST", "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store" },
    });
  }
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (request.method === "POST" && origin && URL.parse(origin)?.host !== url.host) {
    return fail(403, "Open the FullMart page to create an estimate.");
  }
  try {
    base.search = url.search;
    const headers = { Authorization: `Bearer ${token}` };
    const country = request.headers.get("cf-ipcountry");
    if (country && /^[A-Z]{2}$/.test(country)) headers["X-FullMart-Country"] = country;
    let body;
    if (request.method === "POST") {
      headers["Content-Type"] = request.headers.get("content-type") || "";
      body = await request.arrayBuffer();
      if (body.byteLength > maxFormBytes) return fail(413, "This setup is too large. Try a simpler logo.");
    }
    const upstream = await fetch(base, { method: request.method, headers, body, redirect: "manual", signal: AbortSignal.timeout(45000) });
    if ([301, 302, 303, 307, 308].includes(upstream.status)) {
      console.error("FullMart CRM gateway returned an unexpected redirect", upstream.status);
      return fail(503, "The FullMart service is unavailable. Please try again.");
    }
    if (upstream.status === 401) return fail(503, "The FullMart service is unavailable right now.");
    const out = new Headers(securityHeaders);
    for (const name of forwardedHeaders) {
      const value = upstream.headers.get(name);
      if (value) out.set(name, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: out });
  } catch (error) {
    console.error("fullmart proxy failed:", error?.name, error?.message);
    return fail(503, "The FullMart service is unavailable. Please try again.");
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (/^\/api\/fullmart\/quotes\/?$/.test(url.pathname)) return quotes(request, env);
    // Visitor's country (from the connection, never stored), so the site can show the right currency.
    if (url.pathname === "/api/region") {
      const country = String(request.cf?.country || request.headers.get("cf-ipcountry") || "").toUpperCase();
      return Response.json({ country: /^[A-Z]{2}$/.test(country) ? country : null }, { headers: { "Cache-Control": "private, no-store", ...securityHeaders } });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    if (previewPath.test(url.pathname) && !previewAllowed(request, url)) return denied();
    const { pathname } = url;

    // Short link: shotlin.in/pos -> the Shotlin Laundry POS page.
    if (url.pathname.replace(/\/+$/, "") === "/pos") return new Response(null, { status: 302, headers: { Location: "https://shotlin.in/launch-kits/laundry-pos" } });

    // Page URLs have no trailing slash: /fullmart, not /fullmart/. Old links that still have one (or end in
    // /index.html) get a permanent redirect, so search engines and shared links settle on the clean URL.
    // The FullMart preview folder keeps its slash because the app loads its files relative to it.
    if (!pathname.startsWith("/fullmart-preview/")) {
      let clean = pathname.endsWith("/index.html") ? pathname.slice(0, -"/index.html".length) || "/" : pathname;
      if (clean.length > 1) clean = clean.replace(/\/+$/, "") || "/";
      if (clean !== pathname || url.hostname === "www.shotlin.in") {
        if (url.hostname === "www.shotlin.in") url.host = "shotlin.in";
        url.pathname = clean;
        return new Response(null, { status: 308, headers: { Location: url.href, "Cache-Control": "public, max-age=3600" } });
      }
    }

    // Map the clean URL to the file that holds the page: /about -> /about/index.html, / -> /index.html.
    const isFile = /\.[a-z0-9]+$/i.test(pathname.split("/").pop());
    let assetPath = pathname;
    if (demoPath.test(pathname)) assetPath = "/fullmart/demo/index.html";
    else if (!isFile) assetPath = pathname.endsWith("/") ? pathname + "index.html" : pathname + "/index.html";
    const response = await env.ASSETS.fetch(new Request(new URL(assetPath, url), request));
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
    if (pathname.startsWith("/fullmart-preview/")) headers.set("X-Robots-Tag", "noindex, noarchive, noimageindex");
    if (response.ok) {
      if (pathname.startsWith("/assets/")) headers.set("Cache-Control", "public, max-age=31536000, immutable");
      // FullMart preview engine and artwork: large and rarely changed, so repeat visits skip the network.
      else if (/^\/fullmart-preview\/(canvaskit\/|assets\/(?!AssetManifest))/.test(pathname)) headers.set("Cache-Control", "public, max-age=604800, stale-while-revalidate=2592000");
      else if (pathname.startsWith("/fullmart-preview/")) headers.set("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
      else if (pathname.startsWith("/img/")) headers.set("Cache-Control", "public, max-age=2592000, stale-while-revalidate=86400");
    }
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};
