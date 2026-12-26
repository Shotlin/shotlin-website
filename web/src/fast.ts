/** Speed: fetch images before they are scrolled to, and pages before they are clicked. */
type Net = { saveData?: boolean; effectiveType?: string };
const net = (navigator as Navigator & { connection?: Net }).connection;
const slow = !!net?.saveData || /2g/.test(net?.effectiveType ?? "");

function warmImages() {
  const queue = Array.from(document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')).filter((i) => !i.complete || !i.naturalWidth);
  const next = () => {
    const img = queue.shift();
    if (!img) return;
    if (img.complete && img.naturalWidth) return next();
    const done = () => { clearTimeout(t); img.removeEventListener("load", done); img.removeEventListener("error", done); next(); };
    const t = window.setTimeout(done, 6000);
    img.addEventListener("load", done);
    img.addEventListener("error", done);
    img.loading = "eager";
  };
  for (let i = 0; i < 4; i++) next();
}

function prefetchPages() {
  if (!HTMLScriptElement.supports?.("speculationrules")) return;
  const s = document.createElement("script");
  s.type = "speculationrules";
  s.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: "/*" }, { not: { href_matches: "/api/*" } }] }, eagerness: "moderate" }] });
  document.head.append(s);
}

export function goFast() {
  if (slow) return;
  const start = () => setTimeout(() => { warmImages(); prefetchPages(); }, 600);
  if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
}
