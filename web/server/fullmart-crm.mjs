import { fullmartConfiguration } from "./fullmart-config.mjs";

export async function syncFullmartClient(quote, links, localDirectory, createPdf, env = process.env) {
  const endpoint = URL.parse(env.FULLMART_CRM_URL || "");
  const bearer = env.FULLMART_CRM_TOKEN;
  if (!endpoint && !bearer && !env.FULLMART_CRM_URL) return;
  if (!endpoint || !bearer || endpoint.username || endpoint.password ||
      (endpoint.protocol !== "https:" && !(localDirectory && endpoint.hostname === "127.0.0.1" && endpoint.protocol === "http:"))) {
    throw new Error("Invalid FullMart CRM configuration");
  }
  const origin = URL.parse(env.FULLMART_PUBLIC_ORIGIN || "");
  if (!origin || origin.protocol !== "https:" || origin.username || origin.password ||
      origin.pathname !== "/" || origin.search || origin.hash) {
    throw new Error("Set FULLMART_PUBLIC_ORIGIN to the deployed website HTTPS origin");
  }
  const crmOrigin = URL.parse(env.FULLMART_CRM_PUBLIC_ORIGIN || endpoint.origin);
  if (!crmOrigin || crmOrigin.username || crmOrigin.password ||
      (crmOrigin.protocol !== "https:" && !(localDirectory && crmOrigin.hostname === "127.0.0.1" && crmOrigin.protocol === "http:"))) {
    throw new Error("Invalid CRM public origin");
  }
  const absolute = (path) => path ? new URL(path, origin).href : null;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${bearer}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      quoteNumber: quote.quoteNumber, name: quote.name, phone: quote.phone,
      company: quote.design.brand, address: quote.address || "", createdAt: quote.createdAt, expiresAt: links.expiresAt,
      plan: quote.plan, total: quote.totals[quote.plan],
      demo: absolute(links.demo), pdf: absolute(links.pdf), apk: absolute(links.apk),
      demoPassword: quote.demoPassword,
      requirements: {
        modules: quote.modules, services: quote.services, extras: quote.extras, ideas: quote.ideas,
        designCode: quote.designCode, design: quote.designLabels, rateCard: quote.rateCard,
        lines: quote.lines, totals: quote.totals, demoPrices: quote.demoPrices,
        config: fullmartConfiguration(quote),
      },
      pdfDocument: (await createPdf()).toString("base64"),
    }),
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`FullMart CRM returned ${response.status}`);
  const { clientId } = await response.json();
  if (typeof clientId !== "string" || !/^[a-z0-9_-]{1,100}$/i.test(clientId)) throw new Error("Invalid CRM client reference");
  const client = new URL("/login", crmOrigin);
  client.searchParams.set("client", clientId);
  client.searchParams.set("fullmart", quote.quoteNumber);
  return client.href;
}
