# Shotlin search audit · 16 December 2026

**Four sales pages were absent from Google’s index when inspected.** Shotlin’s best immediate opportunity is to connect buyers searching for multi-vendor software with the marketplace offer from Instagram. Google accepted the existing [sitemap](https://shotlin.in/sitemap.xml) today and reported 29 discovered pages. Discovery is an early step. [Google on crawling and indexing](https://developers.google.com/search/help/crawling-index-faq)

## What Google reported

| Inspection on 16 December | Index record | Last crawl |
|---|---|---|
| /launch-kits/marketplace | Unknown URL | None reported |
| /fullmart | Unknown URL | None reported |
| /launch-kits/grocery-delivery | Discovered via sitemap, awaiting indexing | None reported |
| /services/mobile-app-development-kolkata | Discovered via sitemap, awaiting indexing | None reported |

The aggregate sitemap report and individual records update separately. The 11 December coverage snapshot showed 7 indexed pages and 4 exclusions. Three were alternates with proper canonicals (/about, /refund, /launch-kits) and one was the HTTP root redirect. Examples were last crawled on 3 December. Preserve redirects and watch which URLs Google chooses. The four sales pages above are a separate group. [Coverage](https://search.google.com/u/1/search-console/index?resource_id=sc-domain%3Ashotlin.in) · [Sitemaps](https://search.google.com/u/1/search-console/sitemaps?resource_id=sc-domain%3Ashotlin.in)

## Where demand came from

The supplied ZIP is filtered to three months, with daily rows from 15 November through 14 December. The 28-day Insights screenshot also shows 53 impressions, 9 clicks, 16.98% CTR. Eight clicks came from “shotlin” (23 impressions). One click cannot be assigned from the disclosed queries. Every click landed on the homepage. The 6 impressions for “opslin” and 5 for “shotlin.com” warrant checking brand differentiation. The page rows overlap in searches and should never be summed as total impressions.

| Segment | Clicks | Impressions | Average position |
|---|---:|---:|---:|
| India | 8 | 32 | 6.09 |
| US | 1 | 9 | 24.67 |
| Mobile | 5 | 27 | 19.33 |
| Desktop | 4 | 26 | 10.08 |

Australia and UAE had no rows. The sample cannot support a regional conversion forecast. About and Custom received 22 and 16 impressions on their slash forms with no clicks. Check canonical consolidation before rewriting them for CTR. A branded CTR is a poor forecast for generic queries.

## Findings by impact

**High · Discovery and measurement.** Fix the missing paths from homepage to sales offers and track outcomes on the standalone FullMart page. FullMart previously skipped analytics initialization. Count a saved estimate separately from a founder-confirmed enquiry. Inspect each page after release. If still unknown, test live HTML and linking. If crawled and excluded, examine duplicate content, proof and the selected canonical before expanding.

**High · Product clarity.** The reel describes an operator bringing independent phone shops together. A visitor needs seller onboarding, commission, pickup, auctions and repair examples. A separate buyer needs one branded Android app. Show these two routes directly. The launch kit’s seller, rider and operations roles distinguish it from the single-module rate card. [Campaign copy and link](fixes/JODO.md)

**High · Authority.** Search Console displayed zero external and 33 internal links. A [Google Play listing](https://play.google.com/store/apps/details?id=com.lndry.app) credits Shotlin. A credit alone does not establish an inbound link. Start with evidence from shipped projects and individually relevant editorial pitches. [117 prospects](BACKLINKS.csv) · [Qualification and outreach](BACKLINKS.md)

**Medium · Technical and mobile.** The live crawl found 29 direct 200 responses, a self-canonical and one H1 on each, and unique titles and descriptions. The www homepage also responded 200. Mobile inspection showed the guide covering content and FullMart opening the builder automatically. The shared loader could obscure text after a failed module. Field CWV is unknown. The submitted screenshots show 5 HTTPS URLs with zero non-HTTPS and four valid breadcrumb items with zero invalid. These are limited samples. [Technical audit, screenshots and lab measurements](findings/technical.md)

**Medium · Content and trust.** The six product pages emphasize feature lists. Demonstrate a real task on each, including failure handling. Do not apply the founders’ 150+ project claim to the studio’s own portfolio without a documented count. Verify scope of code ownership for subscription customers. Attribute product claims to identifiable releases and keep price examples aligned with the active quote server. Keep existing FAQ answers for readers. Treat FAQ markup as informational.

**Medium · Local and AI discovery.** Public search checks for Shotlin with FullMart grocery and with the marketplace on the .in domain returned no matching result in the search sample. LNDRY surfaced a named credit. An older .com reference creates identity ambiguity. Confirm ownership before cross-linking. Use consistent brand, website and phone data on real profiles. Search results cannot measure citations by assistants. [Maps evidence and eligibility](MAPS-ANALYSIS-shotlin.in.md)

## Delivery and verification

The local patch covers homepage and editorial links, six kit descriptions and headings, a marketplace calculator, FullMart examples and measurement, narrower mobile overlays, a loader fallback, a www redirect for page requests and intrinsic image dimensions. The updated sitemap dates cover materially edited pages. All 29 local pages passed canonical, single H1, title uniqueness and JSON parsing checks. All 311 static image instances have dimensions and alt attributes. This does not judge the quality of each description. The production build passed. Local Chrome verified home, marketplace and FullMart at 320, 390 and 1366 px, including calculator changes, invalid input, no automatic first-open and one Google script per page. Analytics requests were blocked during tests. No real lead was submitted.

The plugin's Python environment was missing. The audit uses direct requests, Chrome, Search Console, the uploaded files and external web research. No synthetic health, authority, volume, geo-grid or assistant ranking score is assigned. The plugin validator and report renderer require /seo setup. [Strategy](SEO-STRATEGY.md) · [Next actions](ACTION-PLAN.md) · [Competitors](COMPETITOR-ANALYSIS.md) · [Keyword map](KEYWORDS.csv)
