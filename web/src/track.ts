/**
 * Analytics + lead capture.
 *  - Google Analytics 4 loads only when site.config.json → analytics.ga4 is set, and only counts a visitor fully after they accept.
 *  - Every brief-form send is also posted to a Google Sheet (analytics.leadsEndpoint) so leads can be exported to Excel.
 * Both are optional: with the config values empty this file does nothing and the site works exactly as before.
 */
import cfg from "../site.config.json";

type GA = (...a: unknown[]) => void;
declare global { interface Window { dataLayer: unknown[]; gtag?: GA } }

const GA_ID = (cfg.analytics?.ga4 || "").trim();
const ENDPOINT = (cfg.analytics?.leadsEndpoint || "").trim();
const KEY = "shotlin-consent";

const stored = (): string | null => { try { return localStorage.getItem(KEY); } catch { return null; } };
const remember = (v: string) => { try { localStorage.setItem(KEY, v); } catch { /* private mode */ } };

/** send a GA4 event (no-op when analytics is off) */
export function track(name: string, params: Record<string, unknown> = {}) {
  window.gtag?.("event", name, params);
}

/** where the visitor came from, kept for the lead row */
const attribution = () => {
  const q = new URLSearchParams(location.search);
  const utm = ["utm_source", "utm_medium", "utm_campaign"].map((k) => q.get(k)).filter(Boolean).join(" / ");
  return { page: location.pathname, referrer: document.referrer ? new URL(document.referrer).hostname : "direct", utm };
};

export interface Lead { name: string; type?: string; stage?: string; budget?: string; timeline?: string; idea?: string; contact?: string; channel: "whatsapp" | "gmail" }

/** a lead has been sent: count it in GA4 and add a row to the Google Sheet */
export function captureLead(l: Lead) {
  track("generate_lead", { method: l.channel, project_type: l.type || "unspecified", budget: l.budget || "unspecified", page_path: location.pathname });
  if (!ENDPOINT) return;
  const body = JSON.stringify({ ...l, ...attribution() });
  try {
    // text/plain keeps this a "simple" request, so Apps Script accepts it without a CORS preflight
    fetch(ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body, keepalive: true }).catch(() => {});
  } catch { /* never block the visitor's message */ }
}

function loadGA() {
  if (!GA_ID || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { (window.dataLayer as unknown[]).push(arguments); } as GA;
  // Consent Mode v2: nothing is stored until the visitor accepts
  window.gtag("consent", "default", { analytics_storage: stored() === "granted" ? "granted" : "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.append(s);
}

function banner() {
  if (!GA_ID || stored()) return;
  const el = document.createElement("div");
  el.className = "consent";
  el.setAttribute("role", "region");
  el.setAttribute("aria-label", "Cookie notice");
  el.setAttribute("data-nosnippet", "");
  el.innerHTML = `<p>We use cookies to count visits and see which pages lead to enquiries. No ads, nothing sold. <a href="/privacy/">Details</a></p><div><button type="button" data-c="granted">Accept</button><button type="button" data-c="denied" class="ghost">No thanks</button></div>`;
  el.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-c]");
    if (!b) return;
    remember(b.dataset.c!);
    window.gtag?.("consent", "update", { analytics_storage: b.dataset.c });
    el.remove();
  });
  document.body.append(el);
}

/** count taps on the contact buttons (WhatsApp, Gmail, phone) anywhere on the site */
function trackClicks() {
  document.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href]");
    if (!a) return;
    const h = a.href;
    const kind = h.includes("wa.me/") ? "whatsapp" : h.includes("mail.google.com") || h.startsWith("mailto:") ? "email" : h.startsWith("tel:") ? "phone" : "";
    if (kind) track("contact_click", { method: kind, page_path: location.pathname });
  }, { capture: true });
}

export function initAnalytics() {
  loadGA();
  banner();
  trackClicks();
}
