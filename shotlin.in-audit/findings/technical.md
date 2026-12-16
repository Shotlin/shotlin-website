# Live crawl and buyer experience · 16 December 2026

These are pre-change observations. See [URL evidence](../raw/crawl-summary.json), [robots](../raw/robots.txt), [sitemap](../raw/sitemap.xml), [browser samples](../raw/visual.json) and the adjacent JPEGs and accessibility tree extracts. The status column holds HTTP status, redirect destination where present and time to first byte in seconds.

## Discovery and identity

- The live XML matched the baseline build byte for byte. All 29 listed URLs returned 200 directly, with one H1 each, 29 distinct titles, 29 distinct descriptions, correct self-canonical URLs and no HTML noindex. Every URL has an incoming anchor from another listed page. The least linked is the grocery checklist (two referring pages). Add context from the cost guide where it discusses delivery integrations.
- A missing path returned 404. HTTP redirected to HTTPS with 301. Both /about/ and /about/index.html redirected directly to /about with 308. Keep tracking older slash forms in URL Inspection. The export showing two spellings cannot establish a current redirect fault.
- **Medium** — https://www.shotlin.in/ also returned 200. Redirect www to the HTTPS apex and check a nested URL with a campaign parameter for a single permanent hop. Compare Google's chosen canonical after recrawl.
- robots.txt lists the sitemap and permits general search and named AI search crawlers outside the preview directory. /fullmart/demo returns 200 and the local template has noindex. Exclude demo variants from the submission. A robots block can prevent crawlers from seeing a preview noindex. Check the actual URL in Search Console before changing preview policy.
- **High** — the 11 December indexing snapshot covers only 11 known URLs and lacks exclusion details. Submit the existing sitemap if still absent, then inspect FullMart, grocery kit and Kolkata service individually. Record Google-selected canonical, last crawl and exclusion reason. Redirected aliases can be expected exclusions. After 30 days compare submitted, discovered and indexed commercial URLs, then investigate remaining groups by reason.

## Structured data, images and machine readability

- All 29 JSON-LD graphs parsed. The site has 28 breadcrumb graphs, 14 Service entries, six BlogPosting entries and 17 FAQPage entries. This checks syntax and declared types only. Four valid breadcrumbs in the screenshot cover a smaller Google sample. Treat FAQ markup as informational. Check visible price, billing interval and taxes against each FullMart offer whenever prices change.
- 311 static image instances include alt attributes. This count includes decorative images and repetitions. 40 lack width or height, including 14 home, seven custom, one about and three per service detail. Check CSS aspect ratio before adding intrinsic dimensions. Retest cold loads for layout shifts.
- [llms.txt](../raw/llms.txt) lists products, founders and social profiles. Search probes covering brand + Kolkata, phone, founders, maps and FullMart surfaced an older .com contact result and no exact brand + FullMart result in this sample. The Play Store listing for [LNDRY](https://play.google.com/store/apps/details?id=com.lndry.app) credits Shotlin. Link verified work to independent product pages with client permission, and substantiate project counts with a definition and dated examples. Repeat probes in 30 days. Search samples do not measure assistant citation frequency.
- The Chrome accessibility tree includes named home navigation, a skip link, a single heading and contact links. FullMart exposes the monthly price in the tree. Check keyboard focus, Escape, modal return and accessible names in the builder. The emptyControls diagnostic counts textless elements heuristically, including possible icons with accessible descendants. It is not a count of confirmed violations. No Lighthouse agentic score was measured.

## Browser evidence

One fresh unthrottled headless Chrome context per row, viewport height 844 CSS pixels. Recorded 4.8 seconds after DOMContentLoaded. Resource bytes come from Resource Timing and may omit cross-origin bytes. Early LCP can capture the loader. CLS is cumulative observed shift excluding recent inputs. Search Console lacks field data on both device types. INP is unknown.

| Page and width | FCP ms | Observed LCP ms | Shift sum | Resource MB |
|---|---:|---:|---:|---:|
| Home 390 |340|468|0.0066|1.77|
| Home 1366 |372|520|0.0011|1.98|
| FullMart 390 |492|492|0.0005|0.46|
| Kolkata service 390 |308|392|0.0110|0.37|

No page exceptions or document-width overflow in these samples. No field pass can be inferred.

- **High** — [mobile home](../raw/home390.jpg) and [service](../raw/mobile-app-development-kolkata390.jpg) show the animated guide covering copy and primary actions. On [desktop](../raw/home1366.jpg) it covers a founder. Start minimized and keep it outside the CTA. Recheck at 320, 390 and 1366 pixels with the consent notice present.
- **High** — [FullMart first visit](../raw/fullmart390.jpg) shows a full-screen configurator after a 700 ms timer. Defer until an explicit action while supporting saved sessions. Track completed enquiries per landing visit alongside builder opens to detect any loss.
- **Medium** — the shared head hides the body until the JS ready class appears. Test with main module blocked and add a timed fail-open for static copy and navigation if needed. Compare on a constrained phone network, including reading and tapping the primary action.
