/**
 * Which price list a visitor should see: India (rupees) or everywhere else (US dollars).
 * Read from the visitor's connection via /api/region (never stored), else their browser time zone, else India.
 * The answer is remembered for the tab so every page and the FullMart builder agree.
 */
export type Region = "IN" | "INTL";
const KEY = "shotlin.region";

export const cachedRegion = (): Region | null => {
  try { const value = sessionStorage.getItem(KEY); return value === "IN" || value === "INTL" ? value : null; } catch { return null; }
};

let lookup: Promise<Region> | null = null;
export const getRegion = (): Promise<Region> => lookup ??= (async () => {
  const hit = cachedRegion();
  if (hit) return hit;
  let region: Region | null = null;
  try {
    const res = await fetch("/api/region", { cache: "no-store" });
    if (res.ok) {
      const { country } = await res.json() as { country: string | null };
      if (country) region = country === "IN" ? "IN" : "INTL";
    }
  } catch { /* fall back to the time zone */ }
  if (!region) {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    region = zone && !/^Asia\/(Calcutta|Kolkata)$/.test(zone) ? "INTL" : "IN";
  }
  try { sessionStorage.setItem(KEY, region); } catch { /* storage off */ }
  return region;
})();
