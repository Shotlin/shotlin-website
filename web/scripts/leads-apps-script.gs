/**
 * Shotlin leads → Google Sheet.
 * Paste this into the Apps Script editor of the Google Sheet (Extensions → Apps Script), then
 * Deploy → New deployment → type "Web app" → Execute as: Me → Who has access: Anyone → copy the Web app URL
 * into web/site.config.json → analytics.leadsEndpoint. Full steps: docs/LEADS-SETUP.md
 */
const HEADERS = ["Received", "Name", "Project type", "Stage", "Budget", "Timeline", "Idea / message", "Contact", "Sent via", "Page", "Came from", "Campaign"];
const MAX = 2000; // characters kept per field

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (!d.name || typeof d.name !== "string") return out({ ok: false });
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) { sheet.appendRow(HEADERS); sheet.setFrozenRows(1); }
    const c = (v) => { v = String(v == null ? "" : v).slice(0, MAX); return /^[=+\-@]/.test(v) ? "'" + v : v; }; // stop spreadsheet-formula injection
    sheet.appendRow([new Date(), c(d.name), c(d.type), c(d.stage), c(d.budget), c(d.timeline), c(d.idea), c(d.contact), c(d.channel), c(d.page), c(d.referrer), c(d.utm)]);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function doGet() { return out({ ok: true, service: "shotlin-leads" }); }

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
