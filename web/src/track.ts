/**
 * Analytics + lead capture.
 *  - Google Analytics 4 loads only when analytics.ga4 is set and a visitor has opted in.
 *  - Every brief-form send is also posted to a Google Sheet (analytics.leadsEndpoint) so leads can be exported to Excel.
 * Both are optional: with the config values empty this file does nothing and the site works exactly as before.
 */
import cfg from "../site.config.json";

type GA = (...a: unknown[]) => void;
declare global { interface Window { dataLayer: unknown[]; gtag?: GA } }

const GA_ID = (cfg.analytics?.ga4 || "").trim();
const ENDPOINT = (cfg.analytics?.leadsEndpoint || "").trim();
const KEY = "shotlin-consent";
type Consent = "granted" | "denied";

const stored = (): string | null => { try { return localStorage.getItem(KEY); } catch { return null; } };
const remember = (v: Consent) => { try { localStorage.setItem(KEY, v); } catch { /* private mode */ } };

let consent = stored();

/** Send a GA4 event only when the visitor has opted in. */
export function track(name: string, params: Record<string, unknown> = {}) {
  if (consent === "granted") window.gtag?.("event", name, params);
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
  if (!GA_ID || consent !== "granted" || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { (window.dataLayer as unknown[]).push(arguments); } as GA;
  // Keep advertising permissions disabled even after analytics opt-in.
  window.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.append(s);
}

function clearAnalyticsCookies() {
  const domains = ["", `domain=${location.hostname};`];
  if (location.hostname.endsWith(".shotlin.in")) domains.push("domain=shotlin.in;");
  for (const cookie of document.cookie.split(";")) {
    const key = cookie.trim().split("=")[0];
    if (key !== "_ga" && !key.startsWith("_ga_")) continue;
    for (const domain of domains) {
      document.cookie = `${key}=; Max-Age=0; path=/; ${domain}`;
    }
  }
}

function banner(opener?: HTMLButtonElement) {
  const existing = document.querySelector<HTMLButtonElement>(".consent button");
  if (existing) {
    if (opener) existing.focus();
    return;
  }

  const el = document.createElement("div");
  el.className = "consent";
  el.setAttribute("role", "region");
  el.setAttribute("aria-label", "Cookie settings");
  el.setAttribute("data-nosnippet", "");
  const details = consent === "granted" ? "Analytics is on." : "Analytics is off.";
  el.innerHTML = `<p>${details} Allow Google Analytics to count visits and see which pages lead to enquiries? <a href="/privacy#cookies-analytics">Privacy details</a></p><div><button type="button" data-c="granted">Accept</button><button type="button" data-c="denied" class="ghost">No thanks</button></div>`;
  el.addEventListener("click", (e) => {
    const choice = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-c]")?.dataset.c;
    if (choice !== "granted" && choice !== "denied") return;

    const withdraw = consent === "granted" && choice === "denied";
    consent = choice;
    remember(choice);
    el.remove();
    opener?.focus();

    if (withdraw) {
      Object.assign(window, { [`ga-disable-${GA_ID}`]: true });
      clearAnalyticsCookies();
      location.reload();
    } else {
      loadGA();
    }
  });
  document.body.append(el);
  if (opener) el.querySelector("button")?.focus();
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
  if (!GA_ID) return;
  loadGA();
  if (!consent) banner();
  document.querySelectorAll<HTMLButtonElement>("[data-cookie-settings]").forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", () => banner(button));
  });
  trackClicks();
}
