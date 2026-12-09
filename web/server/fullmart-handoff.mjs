import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import PDFDocument from "pdfkit";
import { fullmartConfiguration, fullmartPalette } from "./fullmart-config.mjs";

const sourceBundle = new URL("./assets/fullmart-simulation-source.zip", import.meta.url);
const digest = (value) => createHash("sha256").update(value).digest();

export function handoffPassword(localDirectory) {
  let password = process.env.FULLMART_HANDOFF_PASSWORD;
  if (!password && localDirectory) {
    mkdirSync(localDirectory, { recursive: true, mode: 0o700 });
    const filename = join(localDirectory, "handoff-password.secret");
    try { writeFileSync(filename, randomBytes(24).toString("hex") + "\n", { mode: 0o600, flag: "wx" }); }
    catch (error) { if (error.code !== "EEXIST") throw error; }
    password = readFileSync(filename, "utf8").trim();
  }
  return password && /^[\x21-\x7e]{24,96}$/.test(password) ? password : null;
}

export function canOpenHandoff(provided, password) {
  return typeof provided === "string" && provided.length <= 96 && timingSafeEqual(digest(provided), digest(password));
}

function sourceUrl() {
  const url = URL.parse(process.env.FULLMART_HANDOFF_SOURCE_URL || "");
  return url?.protocol === "https:" && !url.username && !url.password ? url : null;
}

export function hasHandoffSource(localDirectory) {
  return localDirectory ? statSync(sourceBundle, { throwIfNoEntry: false })?.isFile() === true
    : Boolean(sourceUrl() && process.env.FULLMART_HANDOFF_SOURCE_TOKEN);
}

async function readPrivateSource(localDirectory) {
  if (localDirectory) return readFileSync(sourceBundle);
  const response = await fetch(sourceUrl(), {
    headers: { Authorization: `Bearer ${process.env.FULLMART_HANDOFF_SOURCE_TOKEN}` },
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok || !response.body) throw new Error("Private simulation source unavailable");
  const parts = [];
  let size = 0;
  for await (const part of response.body) {
    size += part.length;
    if (size > 32 * 1024 * 1024) throw new Error("Private simulation source exceeds size limit");
    parts.push(part);
  }
  const bundle = Buffer.concat(parts, size);
  if (size < 22 || bundle.readUInt32LE() !== 0x04034b50) throw new Error("Invalid private source archive");
  return bundle;
}

export async function sendFullmartHandoff(res, quote, password, localDirectory) {
  const source = await readPrivateSource(localDirectory);
  const doc = new PDFDocument({
    margin: 48, size: "A4", pdfVersion: "1.7ext3",
    userPassword: password, ownerPassword: randomBytes(44).toString("base64url"),
    info: { Title: `Shotlin internal handoff ${quote.quoteNumber}` },
  });
  const palette = fullmartPalette(quote.design);
  const requirements = {
    number: quote.quoteNumber, submittedAt: quote.createdAt, designCode: quote.designCode,
    contact: { name: quote.name, phone: quote.phone }, plan: quote.plan,
    modules: quote.modules, services: quote.services, extras: quote.extras,
    customIdeas: quote.ideas, price: quote.totals, items: quote.lines,
  };
  const addJson = (name, payload) => doc.file(Buffer.from(JSON.stringify(payload, null, 2)), { name, type: "application/json" });
  addJson("requirements.json", requirements);
  addJson("design.json", { design: quote.design, palette, configuration: fullmartConfiguration(quote) });
  if (quote.design.logo) {
    doc.file(Buffer.from(quote.design.logo.split(",")[1], "base64"), { name: "brand-logo.png", type: "image/png" });
  }
  doc.file(source, { name: "fullmart-simulation-source.zip", type: "application/zip" });
  doc.font("Helvetica-Bold").fontSize(24).fillColor("#151925").text("Shotlin internal handoff");
  doc.font("Helvetica").fontSize(11).text(`${quote.quoteNumber}   |   ${quote.designCode}`).moveDown();
  doc.text(`Submitted: ${quote.createdAt}`).text(`Contact: ${quote.name}   ${quote.phone}`)
    .text(`App: ${quote.design.brand || "FullMart"}`).text(`Plan: ${quote.plan}`)
    .text(`Brand colour: ${palette?.seed || "Store originals"}`).text(`Layout: ${quote.designLabels?.layout || quote.design.layout}`).moveDown();
  for (const item of quote.lines) doc.text(`${item.name}  |  INR ${item.monthly} per month  |  INR ${item.purchase} once`);
  if (quote.ideas.length) {
    doc.moveDown().font("Helvetica-Bold").text("Custom requirements").font("Helvetica");
    for (const item of quote.ideas) doc.text(item);
  }
  doc.moveDown().text("Open Attachments for the requirement and design JSON, any brand logo and the simulation source package.");
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${quote.quoteNumber}-Shotlin-Handoff.pdf"`);
  const sent = pipeline(doc, res);
  doc.end();
  await sent;
}
