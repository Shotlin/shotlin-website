# Shotlin SEO & backlink playbook

Last updated 2026-11-16. Nothing here guarantees a ranking: it removes blockers, builds the signals Google uses to understand *who Shotlin is*, and lists the off-site work that only you can do (accounts, listings, outreach).

## 0. Blockers — fix these first

| # | Problem found | Fix |
|---|---|---|
| 1 | **`shotlin.in` is expired at Hostinger** (the live page says "Your domain is expired"). Google, customers and your mailbox `hello@shotlin.in` cannot work until it is renewed. | Renew the domain in Hostinger → then in Vercel (Project → Settings → Domains) add `shotlin.in` and `www.shotlin.in`, and set DNS exactly as Vercel shows (usually `A 76.76.21.21` for the apex and `CNAME cname.vercel-dns.com` for `www`). Set `www` → `shotlin.in` redirect. |
| 2 | Pages declare `https://shotlin.in/...` as canonical, so until the domain serves the site Google may keep indexing the `vercel.app` copy. | After the domain works, add the redirect below to `web/vercel.json` so `shotlin-website.vercel.app` 301s to `shotlin.in` (do **not** add it earlier — it would send visitors to a dead domain). |
| 3 | `hello@shotlin.in` is the public email on every page. It only works if a mailbox exists on the (renewed) domain. | Renew Hostinger email, or point `hello@` at a working inbox / forwarder. Until then use WhatsApp. |
| 4 | WhatsApp number: you sent `+9170745027635` (11 digits after +91). Shotlin's public WhatsApp Business profile shows **+91 70745 02635**, which is what the site now uses. | Confirm. Change it once in `web/site.config.json` (`wa`, `waDisplay`, `tel`) and rebuild. |
| 5 | The six testimonials on the home page are **samples** ("Client name", generated avatars). They are hidden from search snippets (`data-nosnippet`) but visitors still see them. | Replace with real quotes (name, company, photo) or remove the section before promoting the site. Fake testimonials hurt trust and can breach consumer-protection rules. |

Redirect to add to `web/vercel.json` after the domain is live:

```json
"redirects": [
  { "source": "/(.*)", "has": [{ "type": "host", "value": "shotlin-website.vercel.app" }], "destination": "https://shotlin.in/$1", "permanent": true }
]
```

## 1. Launch-day checklist (after the domain is live)

1. Push this code to GitHub → Vercel deploys. Open `https://shotlin.in/sitemap.xml`, `/robots.txt`, `/llms.txt` — all must load.
2. **Google Search Console**: add a *Domain* property for `shotlin.in` (DNS TXT verification). Submit `https://shotlin.in/sitemap.xml`. Use *URL inspection → Request indexing* for `/`, `/services/`, the six `/services/...` pages, `/launch-kits/`, `/custom/`, `/about/`, `/contact/`.
3. **Bing Webmaster Tools** → import from Search Console. (Bing feeds ChatGPT Search, Copilot and DuckDuckGo.)
4. **Google Business Profile** (service-area business, category *Software company* / *Mobile app development company*, area: Kolkata + India, website `https://shotlin.in/`). Verify it — this is the strongest local + brand signal available.
5. Run `python web/scripts/seo_check.py` after every build (must show 0 errors) and PageSpeed Insights on `/` and one service page.

## 2. What the site now does for SEO (already shipped)

- **Entity schema** on every page: Organization + ProfessionalService (`@id https://shotlin.in/#org`), WebSite (`name: Shotlin`, alternate names), both founders as Person with `sameAs` to LinkedIn, Instagram and their portfolio sites; Service, FAQPage, BreadcrumbList, Article/BlogPosting, ItemList, ContactPage, AboutPage.
- **6 service landing pages + hub** (`/services/…`) with answer-first intros, FAQs, real project proof and internal links.
- 6 articles with takeaways, FAQ markup, author links, related reading.
- `sameAs` / `rel="me"` links to every social profile; footer + Contact page list them with descriptive anchors.
- `robots.txt` allows search *and* AI-search crawlers (OAI-SearchBot, Claude-SearchBot, PerplexityBot); `llms.txt` is included for completeness (Google says it neither helps nor hurts).
- Image `width`/`height` on all images (no layout shift), single H1 per page, unique titles/descriptions, hreflang `en-IN`, noindex on the 404, security + cache headers (`vercel.json`), counters/odometers render through CSS so real numbers are in the HTML, loader/bot/modal are `data-nosnippet`.
- Gmail compose CTAs: every "email us" action opens Gmail with To, Subject and Body prefilled (`mailto:` fallback on the Contact page).

## 3. Keyword map

Search volumes are **not measured** here (no paid keyword tool connected). Use Search Console after launch, Google Keyword Planner (free with an Ads account) or `/seo dataforseo` once you add a key.

| Cluster (intent) | Target page |
|---|---|
| shotlin, shotlin.in, shotlin studio (brand) | `/` , `/about/` |
| mobile app development company in Kolkata / app developers Kolkata (local commercial) | `/services/mobile-app-development-kolkata/` |
| Flutter app development company India (commercial) | `/services/flutter-app-development/` + blog *Flutter for startups* |
| SaaS development company India, POS/CRM/dashboard development | `/services/saas-development/` |
| AI agent development, WhatsApp AI chatbot, MCP server development | `/services/ai-agent-development/` + blog *What is an MCP server* |
| DevOps services India, VPS deployment, deploy on own server | `/services/devops-cloud-deployment/` + blog *Own your servers* |
| website development company Kolkata, SEO-friendly website | `/services/website-development-seo/` |
| grocery delivery app development, quick commerce app, laundry app, marketplace app (product) | `/launch-kits/` + `/launch-kits/<kit>/` + blog *Grocery delivery checklist* |
| app development cost India, launch kit vs custom (informational) | blog posts |

**Next content to write** (informational queries that build authority and earn links): *Quick-commerce app development cost in India*, *How to build a laundry app with POS*, *WhatsApp AI agent for small businesses*, *Flutter vs React Native for startups*, *How to deploy a Node.js app on a VPS*. Publish one every 1–2 weeks with real screenshots and numbers.

## 4. Competitor findings (Firecrawl, 16 Nov 2026)

- **futuredesks.com** — essentially no on-page SEO: `<title>FutureDesks</title>`, description "Generated by create next app", no canonical, no structured data, content rendered client-side. Its page set (Home / Prebuilt / Customized / About / Contact / Blogs) is what Shotlin mirrors, with real SEO on top.
- **Kolkata agencies that rank** for "app development company Kolkata" (HTSM, Encoders, Arisu, Webgen, Unika, TimD, Turain): long city+service pages (1,000+ words), FAQ, portfolio, address/geo tags, WhatsApp CTAs, lots of directory listings (GoodFirms, JustDial). Weak spots to beat them on: generic copy, no entity schema, little real proof. Shotlin's edge: named shipped products with screenshots, founders as named authors, owned-infrastructure angle, fast static pages.
- **Brand SERP "shotlin"** (India): today Google shows Shotlin's LinkedIn page, Instagram, `shotlin.com` (an unrelated parked domain), Sayan's LinkedIn, `sayanthecoder.in/work/shotlin`, `souvikthecoder.in`, and an unrelated UK company (ILI (Shotlin) Limited). To win this query `shotlin.in` must be live, indexed, and referenced consistently by all of those profiles.

## 5. Brand SERP plan (make `shotlin.in` #1 for "Shotlin")

1. Domain live + canonical + sitemap + Search Console (section 1).
2. Every profile uses the **same name, description and link**: *Shotlin — product studio in Kolkata · https://shotlin.in* (LinkedIn, Instagram, Facebook, Google Business Profile, GitHub, X, YouTube, directories).
3. Both founders' LinkedIn headlines/About link to `https://shotlin.in/` ("Founder & CEO at Opslin; building Shotlin" etc.) and the LinkedIn company page website field is exactly `https://shotlin.in/`.
4. `sayanthecoder.in` and `souvikthecoder.in` link to `https://shotlin.in/` with the anchor "Shotlin" in their header/footer and on case-study pages ("Built with Shotlin").
5. Every client site you control gets a footer credit: **"Built by Shotlin"** → `https://shotlin.in/` (Bakaloo, FreshCart, Dealker, LNDRY, Radha, Jimmy & Wax, Agnix Studio, Opslin). These are real, relevant, contextual links — your best quick win.
6. Get a few third-party mentions with the brand name (guest posts, podcasts, directory profiles). Brand mentions correlate with AI-answer visibility more than raw link counts.

## 6. Backlink plan (white-hat only)

**Tier 1 — you own these (do this week):** LinkedIn company page, Instagram, Facebook page, Google Business Profile, GitHub organisation (README linking to `shotlin.in`), X, YouTube channel, Crunchbase, Product Hunt (Opslin and Shotlin), Medium/dev.to/Hashnode profiles, Indie Hackers, Clutch, GoodFirms, DesignRush, Sortlist, JustDial, Sulekha, Startup India profile.

**Tier 2 — earned:** publish the articles on dev.to / Hashnode / Medium with a canonical link back to `shotlin.in`; answer questions on Quora, Reddit (r/startups, r/FlutterDev, r/devops — follow each sub's self-promotion rules) and Stack Overflow with genuine help; reply to journalist requests (Featured, Qwoted); pitch Indian startup media (YourStory, Inc42, Entrackr, Kolkata Startup Hub) with a real story (e.g. "How a two-founder studio shipped 150+ apps"); sponsor/speak at local meetups (Flutter Kolkata, GDG Kolkata).

**Tier 3 — assets that attract links:** original data (cost benchmarks, launch checklists), free tools (app-cost estimator, launch-kit chooser), open-source snippets, case-study pages with measurable results.

**Anchor text:** mostly the brand ("Shotlin", "shotlin.in"), some descriptive ("app development company in Kolkata"), never exact-match spam. **Don't** buy links, join link farms/PBNs, mass-submit to hundreds of directories, or swap links at scale — Google's spam policies penalise this.

NAP consistency: Name **Shotlin**, Website **https://shotlin.in/**, Email **hello@shotlin.in**, Phone **+91 70745 02635**, City **Kolkata, West Bengal, India** — identical everywhere.

## 7. Ready-to-paste profile copy

**One-liner (≤110 chars):** Product studio in Kolkata building apps, SaaS, AI agents and websites for startups.

**Short bio (≈300 chars):** Shotlin is a product studio in Kolkata founded by Sayan Mondal and Souvik. We design, build and launch mobile apps (Flutter), SaaS platforms, AI agents and SEO-first websites — 150+ projects shipped — and deploy them on servers our clients own. https://shotlin.in

**Long description:** Shotlin helps startups go from idea to a running product with one team that owns the outcome. Services: mobile app development (Android & iOS), SaaS and dashboards (Next.js, Node.js), AI agents and WhatsApp automation (RAG, MCP), DevOps and cloud deployment, and fast SEO-first websites. Launch kits (grocery delivery, marketplace, laundry & POS, retail AI, D2C) start from products already running in production. Shipped products include Bakaloo, FreshCart, Dealker, LNDRY, Radha, Jimmy & Wax and Opslin, our own deployment platform. Based in Kolkata, working across India and worldwide.

**Instagram bio:** Product studio · Kolkata · apps, SaaS & AI for startups · 150+ shipped 🚀 shotlin.in

## 8. Monitoring routine

- Weekly: Search Console (queries, pages, coverage), `python web/scripts/seo_check.py`, new article or case study.
- Monthly: PageSpeed Insights (home + one service page), refresh any page whose facts changed, review new backlinks (Search Console → Links), check the brand SERP for "shotlin".
- Tools in this repo: `web/scripts/seo_check.py` (site audit), `web/scripts/img_dims.py` (image sizes), the `claude-seo` skills (`/seo audit https://shotlin.in`, `/seo page`, `/seo geo`, `/seo schema`, `/seo backlinks`) — local clone in `_tools/claude-seo`, runtime installed under `~/.claude/skills/seo`.

## 9. Where things live

- Contacts, phone, social URLs: `web/site.config.json` (single source).
- Entity schema + Gmail builder: `web/scripts/seo.py`. Service page copy: `web/scripts/seo_pages.py`. Page generator + sitemap: `web/scripts/site.py` and `web/scripts/build_home.py` (run both, then `npm run build`).
