import { createHash, randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { buffer } from "node:stream/consumers";
import pg from "pg";
import PDFDocument from "pdfkit";
import catalog from "../src/fullmart/catalog.json" with { type: "json" };
import { canDownloadApk, sendFullmartApk } from "./fullmart-apk.mjs";
import { isHexColour, isLogoData } from "../src/fullmart/brand.mjs";
import { fullmartConfiguration, fullmartPalette } from "./fullmart-config.mjs";
import { canOpenHandoff, handoffPassword, hasHandoffSource, sendFullmartHandoff } from "./fullmart-handoff.mjs";

import { syncFullmartClient } from "./fullmart-crm.mjs";

const demoSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const quoteLifetimeMs = 30 * 24 * 60 * 60 * 1000;
const price = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const ist = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

class RequestError extends Error {
  constructor(status, message, details = {}) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function safeText(value, max) {
  if (typeof value !== "string" || value.length > max) return "";
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
}

function choice(value, choices) {
  if (!choices.some((option) => option.id === value)) throw new RequestError(422, "Review the options in your setup.");
  return value;
}

function selected(value, choices) {
  if (!Array.isArray(value) || value.length > choices.length) throw new RequestError(422, "Review the options in your setup.");
  for (const id of value) choice(id, choices);
  return choices.filter((option) => value.includes(option.id)).map((option) => option.id);
}

function normalizedLogo(value) {
  if (value == null || value === "") return "";
  if (!isLogoData(value)) throw new RequestError(422, "Upload a supported logo.");
  const image = Buffer.from(value.split(",")[1], "base64");
  if (image.length < 45 || image.toString("ascii", 12, 16) !== "IHDR" ||
      image.readUInt32BE(16) !== 128 || image.readUInt32BE(20) !== 128) {
    throw new RequestError(422, "Upload your logo again from the Design step.");
  }
  return value;
}

function businessSlug(brand) {
  return brand.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "fullmart-demo";
}

function timestampSlug(base, createdAt) {
  const date = new Date(createdAt);
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
  return `${base}-${day}-${date.getTime()}-${randomBytes(4).toString("hex")}`;
}

function saveSnapshot(input) {
  if (!input || typeof input !== "object" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(input.requestId ?? "")) {
    throw new RequestError(422, "Please try creating the estimate again.");
  }
  if (input.rateCard !== catalog.rateCard) {
    throw new RequestError(409, "Pricing changed. Review the new estimate before you continue.", { code: "RATE_CARD_CHANGED", catalog });
  }
  const name = safeText(input.name, 100);
  const address = safeText(input.address, 240);
  let phone = String(input.phone ?? "").replace(/[\s().-]/g, "");
  if (/^[6-9]\d{9}$/.test(phone)) phone = `+91${phone}`;
  if (!name || !/^\+[1-9]\d{7,14}$/.test(phone)) throw new RequestError(422, "Enter your name and a valid WhatsApp number.");
  if (!["monthly", "purchase"].includes(input.plan)) throw new RequestError(422, "Choose a payment option.");
  if (!Array.isArray(input.ideas) || input.ideas.length > 8) throw new RequestError(422, "You can add up to eight ideas.");

  const modules = selected(input.modules, catalog.modules);
  if (!modules.length) throw new RequestError(422, "Choose at least one store before creating an estimate.");
  const services = modules.includes("services") ? selected(input.services, catalog.services) : [];
  const requestedExtras = selected(input.extras, catalog.extras);
  const extras = catalog.extras.filter(({ id, requires }) => requestedExtras.includes(id) &&
    (!requires || modules.includes(requires))).map(({ id }) => id);
  if (extras.length !== requestedExtras.length) throw new RequestError(422, "Add the main module for every selected feature.");
  const colour = input.colour === "custom" ? "custom" : choice(input.colour, catalog.colours);
  if (colour === "custom" && !isHexColour(input.customColour)) throw new RequestError(422, "Choose a valid brand colour.");
  const design = {
    brand: safeText(input.brand, 40),
    layout: choice(input.layout, catalog.layouts),
    colour,
    customColour: colour === "custom" ? input.customColour.toLowerCase() : null,
    logo: normalizedLogo(input.logo),
    sections: selected(input.sections, catalog.sections),
  };
  const ideas = input.ideas.map((idea) => safeText(idea, 300)).filter(Boolean);
  const designLabels = {
    layout: catalog.layouts.find(({ id }) => id === design.layout).name,
    colour: colour === "custom" ? design.customColour : catalog.colours.find(({ id }) => id === colour).name,
    sections: catalog.sections.filter(({ id }) => design.sections.includes(id)).map(({ name }) => name),
  };
  const lines = [...catalog.modules.filter(({ id }) => modules.includes(id)),
    ...catalog.services.filter(({ id }) => services.includes(id)),
    ...catalog.extras.filter(({ id }) => extras.includes(id))]
    .map(({ id, name, monthly, purchase }) => ({ id, name, monthly, purchase }));
  const totals = lines.reduce((sum, line) => ({
    monthly: sum.monthly + line.monthly,
    purchase: sum.purchase + line.purchase,
  }), { monthly: 0, purchase: 0 });
  const code = createHash("sha256").update(JSON.stringify({ modules, services, ...design })).digest("hex").slice(0, 10).toUpperCase();
  return {
    requestId: input.requestId, quoteNumber: `FM-${randomBytes(6).toString("hex").toUpperCase()}`,
    createdAt: new Date().toISOString(), name, phone, address, plan: input.plan, modules, services, extras, design,
    serviceNames: catalog.services.filter(({ id }) => services.includes(id)).map(({ name }) => name),
    designCode: `FM-D-${code}`, designLabels, lines, totals, ideas, rateCard: catalog.rateCard, demoPrices: catalog.demoPrices,
    pdfToken: randomBytes(24).toString("hex"),
    demoToken: randomBytes(24).toString("hex"),
    demoSlug: businessSlug(design.brand),
    demoPassword: randomBytes(12).toString("base64url"),
  };
}

export function localQuoteStore(directory) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(directory, "quotes.sqlite3"));
  db.exec(`PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS fullmart_quotes (request_id TEXT PRIMARY KEY, pdf_token TEXT NOT NULL UNIQUE, snapshot TEXT NOT NULL);
    CREATE UNIQUE INDEX IF NOT EXISTS fullmart_quote_demo ON fullmart_quotes (json_extract(snapshot, '$.demoToken'));
    CREATE UNIQUE INDEX IF NOT EXISTS fullmart_quote_slug ON fullmart_quotes (json_extract(snapshot, '$.demoSlug'));
    CREATE UNIQUE INDEX IF NOT EXISTS fullmart_quote_number ON fullmart_quotes (json_extract(snapshot, '$.quoteNumber'));`);
  const insert = db.prepare("INSERT INTO fullmart_quotes VALUES (?, ?, ?) ON CONFLICT DO NOTHING");
  const byRequest = db.prepare("SELECT snapshot FROM fullmart_quotes WHERE request_id = ?");
  const byToken = db.prepare("SELECT snapshot FROM fullmart_quotes WHERE pdf_token = ?");
  const byDemo = db.prepare("SELECT snapshot FROM fullmart_quotes WHERE json_extract(snapshot, '$.demoToken') = ?");
  const bySlug = db.prepare("SELECT snapshot FROM fullmart_quotes WHERE json_extract(snapshot, '$.demoSlug') = ?");
  const byNumber = db.prepare("SELECT snapshot FROM fullmart_quotes WHERE json_extract(snapshot, '$.quoteNumber') = ?");
  const parse = (row) => row ? JSON.parse(row.snapshot) : null;
  return {
    save(snapshot) {
      const base = snapshot.demoSlug;
      for (let attempt = 0; attempt < 4; attempt++) {
        const candidate = attempt ? { ...snapshot, demoSlug: timestampSlug(base, snapshot.createdAt) } : snapshot;
        insert.run(candidate.requestId, candidate.pdfToken, JSON.stringify(candidate));
        const saved = parse(byRequest.get(snapshot.requestId));
        if (saved) return saved;
      }
      throw new Error("Could not allocate demo URL");
    },
    find: (token) => parse(byToken.get(token)),
    findDemo: (token) => parse(byDemo.get(token)),
    findSlug: (slug) => parse(bySlug.get(slug)),
    findByNumber: (number) => parse(byNumber.get(number)),
  };
}

let pool;
export function liveQuoteStore() {
  if (!process.env.DATABASE_URL) throw new RequestError(503, "Online quote storage is unavailable. Your setup is ready to try again.");
  pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 5000 });
  return {
    async save(snapshot) {
      const base = snapshot.demoSlug;
      for (let attempt = 0; attempt < 4; attempt++) {
        const candidate = attempt ? { ...snapshot, demoSlug: timestampSlug(base, snapshot.createdAt) } : snapshot;
        const row = await pool.query(`INSERT INTO fullmart_quotes (request_id, pdf_token, snapshot)
          VALUES ($1, $2, $3::jsonb) ON CONFLICT DO NOTHING RETURNING snapshot`,
          [candidate.requestId, candidate.pdfToken, JSON.stringify(candidate)]);
        if (row.rows.length) return row.rows[0].snapshot;
        const existing = await pool.query("SELECT snapshot FROM fullmart_quotes WHERE request_id = $1", [snapshot.requestId]);
        if (existing.rows.length) return existing.rows[0].snapshot;
      }
      throw new Error("Could not allocate demo URL");
    },
    async find(token) {
      const result = await pool.query("SELECT snapshot FROM fullmart_quotes WHERE pdf_token = $1", [token]);
      return result.rows[0]?.snapshot ?? null;
    },
    async findDemo(token) {
      const result = await pool.query("SELECT snapshot FROM fullmart_quotes WHERE snapshot->>'demoToken' = $1", [token]);
      return result.rows[0]?.snapshot ?? null;
    },
    async findSlug(slug) {
      const result = await pool.query("SELECT snapshot FROM fullmart_quotes WHERE snapshot->>'demoSlug' = $1", [slug]);
      return result.rows[0]?.snapshot ?? null;
    },
    async findByNumber(number) {
      const result = await pool.query("SELECT snapshot FROM fullmart_quotes WHERE snapshot->>'quoteNumber' = $1", [number]);
      return result.rows[0]?.snapshot ?? null;
    },
  };
}

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

async function readInput(req) {
  if (!(req.headers["content-type"] ?? "").startsWith("application/json")) throw new RequestError(415, "Send the form as JSON.");
  if (req.body !== undefined) {
    const raw = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
    if (Buffer.byteLength(raw) > 115000) throw new RequestError(413, "This setup is too large. Try a simpler logo.");
    return JSON.parse(raw);
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += Buffer.byteLength(chunk);
    if (size > 115000) throw new RequestError(413, "This setup is too large. Try a simpler logo.");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function sameDraft(previous, current) {
  return ["name", "phone", "plan", "modules", "services", "extras", "design", "ideas", "rateCard"]
    .every((key) => JSON.stringify(previous[key]) === JSON.stringify(current[key])) &&
    (previous.address ?? "") === current.address;
}

function createPdf(quote) {
  const money = (amount) => `INR ${price.format(amount)}`;
  const title = quote.demoPrices ? "FullMart demo estimate" : "FullMart estimate";
  const doc = new PDFDocument({ margin: 52, size: "A4", info: { Title: `${title} ${quote.quoteNumber}` } });
  doc.font("Helvetica-Bold").fontSize(26).fillColor("#192145").text(title);
  doc.font("Helvetica").fontSize(11).fillColor("#333333")
    .text(`${quote.quoteNumber}  |  ${ist.format(new Date(quote.createdAt))} IST`)
    .text(`Prepared for ${quote.name}`).text(`WhatsApp number: ${quote.phone}`);
  if (quote.address) doc.text(`Business address: ${quote.address}`);
  doc.moveDown();
  if (quote.demoPrices) doc.text("Sample software prices. Shotlin will confirm the commercial quote.").moveDown();
  doc.font("Helvetica-Bold").text("Your setup").font("Helvetica");
  const { brand, layout, colour, sections } = quote.design;
  const labels = quote.designLabels ?? { layout, colour, sections };
  doc.text(`App name: ${brand || "FullMart"}`)
    .text(`Design code: ${quote.designCode}`)
    .text(`Brand colour: ${fullmartPalette(quote.design)?.seed ?? labels.colour}`);
  if (quote.modules.includes("grocery")) {
    doc.text(`Grocery layout: ${labels.layout}`)
      .text(`Grocery sections: ${labels.sections.join(", ") || "Core sections only"}`);
  }
  doc.moveDown();
  doc.font("Helvetica-Bold").text("Software components").font("Helvetica");
  for (const line of quote.lines) {
    doc.text(`${line.name}  |  ${money(line.monthly)}/month  |  ${money(line.purchase)} once`);
  }
  doc.moveDown().font("Helvetica-Bold")
    .text(`Managed monthly: ${money(quote.totals.monthly)}/month`)
    .text(`One-time purchase: ${money(quote.totals.purchase)}`)
    .text(`Selected: ${quote.plan === "monthly" ? "Managed monthly" : "One-time purchase"}`).font("Helvetica");
  if (quote.ideas.length) {
    doc.moveDown().font("Helvetica-Bold").text("Ideas for Shotlin to price").font("Helvetica");
    for (const idea of quote.ideas) doc.text(`- ${idea}`);
  }
  doc.end();
  return doc;
}

function writePdf(res, quote) {
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="${quote.quoteNumber}.pdf"`);
  createPdf(quote).pipe(res);
}

export async function handleFullmartQuote(req, res, getStore, localDirectory, crmEnv) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("Referrer-Policy", "no-referrer");
  try {
    const params = new URL(req.url, "http://localhost").searchParams;
    if (req.method === "POST") {
      const origin = req.headers.origin;
      const host = req.headers.host;
      if (origin && URL.parse(origin)?.host !== host) throw new RequestError(403, "Open the FullMart page to create an estimate.");
      if (params.has("handoff")) {
        const password = handoffPassword(localDirectory);
        if (!password || !hasHandoffSource(localDirectory)) throw new RequestError(503, "The internal handoff hasn’t been configured.");
        if (!canOpenHandoff(req.headers["x-fullmart-handoff"], password)) throw new RequestError(401, "The team password is incorrect.");
        const { number } = await readInput(req) ?? {};
        if (typeof number !== "string" || !/^FM-[0-9A-F]{12}$/.test(number)) throw new RequestError(422, "Enter the estimate number.");
        const quote = await getStore().findByNumber(number);
        if (!quote) throw new RequestError(404, "Estimate not found.");
        await sendFullmartHandoff(res, quote, password, localDirectory);
        return;
      }
      const snapshot = saveSnapshot(await readInput(req));
      const saved = await getStore().save(snapshot);
      if (!sameDraft(saved, snapshot)) throw new RequestError(409, "Your setup changed. Create a new estimate.");
      const links = {
        demo: saved.demoSlug ? `/fullmart/demo/${saved.demoSlug}/` : `/fullmart/demo/?id=${saved.demoToken}`,
        pdf: `/api/fullmart/quotes?pdf=${saved.pdfToken}`,
        apk: canDownloadApk(localDirectory) ? `/api/fullmart/quotes?apk=${saved.pdfToken}` : null,
        expiresAt: new Date(Date.parse(saved.createdAt) + quoteLifetimeMs).toISOString(),
      };
      let crm;
      try {
        crm = await syncFullmartClient(saved, links, localDirectory, () => buffer(createPdf(saved)), crmEnv);
      } catch (error) {
        console.error("FullMart CRM sync failed", error?.name);
        throw new RequestError(503, "Your estimate was saved. Try again to finish saving it to Shotlin.");
      }
      sendJson(res, 201, {
        quoteNumber: saved.quoteNumber, designCode: saved.designCode, createdAt: saved.createdAt,
        totals: saved.totals, demoPrices: saved.demoPrices, lines: saved.lines,
        demoPassword: saved.demoPassword ?? null, crm, ...links,
      });
      return;
    }
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET, POST");
      throw new RequestError(405, "This action is unavailable.");
    }
    if (params.has("builder")) {
      // Vercel derives this from the incoming IP. A local preview has no network country.
      const region = process.env.VERCEL === "1" ? req.headers["x-vercel-ip-country"] : null;
      sendJson(res, 200, { catalog, country: typeof region === "string" && /^[A-Z]{2}$/.test(region) ? region : null });
      return;
    }
    const slug = params.get("business");
    if (slug !== null) {
      if (slug.length > 96 || !demoSlugPattern.test(slug)) throw new RequestError(404, "Demo not found.");
      const quote = await getStore().findSlug(slug);
      if (!quote || Date.now() - Date.parse(quote.createdAt) >= quoteLifetimeMs) throw new RequestError(404, "Demo not found or link expired.");
      if (!canOpenHandoff(req.headers["x-fullmart-demo-password"], quote.demoPassword)) {
        throw new RequestError(401, "Enter the password for this demo.");
      }
      sendJson(res, 200, fullmartConfiguration(quote));
      return;
    }
    if (params.has("demo")) {
      const token = params.get("demo");
      if (!token || !/^[a-f0-9]{48}$/.test(token)) throw new RequestError(404, "Demo not found.");
      const quote = await getStore().findDemo(token);
      if (!quote || quote.demoSlug || Date.now() - Date.parse(quote.createdAt) >= quoteLifetimeMs) throw new RequestError(404, "Demo not found or link expired.");
      sendJson(res, 200, fullmartConfiguration(quote));
      return;
    }
    const isApk = params.has("apk");
    const token = params.get(isApk ? "apk" : "pdf");
    if (!token || !/^[a-f0-9]{48}$/.test(token)) throw new RequestError(404, "Estimate not found.");
    const quote = await getStore().find(token);
    if (!quote || Date.now() - Date.parse(quote.createdAt) > quoteLifetimeMs) throw new RequestError(404, "Estimate not found or link expired.");
    if (isApk) {
      if (!canDownloadApk(localDirectory)) throw new RequestError(503, "Android demo downloads are unavailable right now.");
      await sendFullmartApk(res, quote, localDirectory);
    } else {
      writePdf(res, quote);
    }
  } catch (error) {
    if (res.headersSent || res.destroyed) return res.end();
    if (error instanceof RequestError) return sendJson(res, error.status, { error: error.message, ...error.details });
    if (error instanceof SyntaxError) return sendJson(res, 400, { error: "The form could not be read. Please try again." });
    console.error("FullMart quote error", error?.code ?? error?.name);
    sendJson(res, 503, { error: "We couldn’t save your estimate. Your setup is ready to try again." });
  }
}
