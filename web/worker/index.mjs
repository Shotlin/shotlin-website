// Cloudflare-style Worker: serves the built site (dist) and proxies the FullMart API to the CRM.
const maxFormBytes = 115000;
const forwardedHeaders = ["content-type", "content-disposition", "cache-control", "x-robots-tag", "referrer-policy"];
const demoPath = /^\/fullmart\/demo\/[a-z0-9]+(?:-[a-z0-9]+)*\/?$/;
const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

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
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    if (demoPath.test(url.pathname)) {
      return env.ASSETS.fetch(new Request(new URL("/fullmart/demo/", url), request));
    }
    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
    if (response.ok) {
      const { pathname } = url;
      if (pathname.startsWith("/assets/")) headers.set("Cache-Control", "public, max-age=31536000, immutable");
      // FullMart preview engine and artwork: large and rarely changed, so repeat visits skip the network.
      else if (/^\/fullmart-preview\/(canvaskit\/|assets\/(?!AssetManifest))/.test(pathname)) headers.set("Cache-Control", "public, max-age=604800, stale-while-revalidate=2592000");
      else if (pathname.startsWith("/fullmart-preview/")) headers.set("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
      else if (pathname.startsWith("/img/")) headers.set("Cache-Control", "public, max-age=2592000, stale-while-revalidate=86400");
    }
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};
