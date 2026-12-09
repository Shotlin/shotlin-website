"""SEO sanity check for the built site (web/dist).

Run after `npm run build`:   python scripts/seo_check.py
Checks every page for: title/description length + uniqueness, exactly one H1, canonical, hreflang,
JSON-LD validity, unresolved %%tokens%%, internal link integrity, images without alt, sitemap coverage.
Exit code 1 if any ERROR is found (warnings do not fail the run).
"""
import json
import re
import sys
from collections import Counter
from html import unescape
from pathlib import Path
from urllib.parse import urlparse, urldefrag

ROOT = Path(__file__).resolve().parent.parent / "dist"
SITE = "https://shotlin.in"
errors: list[str] = []
warns: list[str] = []


def E(msg): errors.append(msg)
def W(msg): warns.append(msg)


pages = {}
preview = "/fullmart-preview/"
for f in ROOT.rglob("*.html"):
    rel = f.relative_to(ROOT).as_posix()
    url = "/" if rel == "index.html" else "/" + rel.removesuffix("index.html") if rel.endswith("/index.html") or rel.endswith("index.html") else "/" + rel
    pages[url] = f.read_text(encoding="utf-8")

private_pages = {preview, "/fullmart/demo/", "/fullmart/team/"}
titles, descs = Counter(), Counter()
all_links = set()
for url, h in sorted(pages.items()):
    if url in private_pages:
        if not re.search(r'<meta name="robots" content="noindex(?:[,\s]|")', h): E(f"{url}: private FullMart page should be noindex")
        continue
    is404 = url == "/404.html"
    t = re.search(r"<title>(.*?)</title>", h, re.S)
    d = re.search(r'<meta name="description" content="(.*?)"', h, re.S)
    title = unescape(t.group(1)).strip() if t else ""
    desc = unescape(d.group(1)).strip() if d else ""
    titles[title] += 1; descs[desc] += 1
    if not title: E(f"{url}: missing <title>")
    elif len(title) > 70: W(f"{url}: title {len(title)} chars (may truncate): {title}")
    elif len(title) < 25: W(f"{url}: title short ({len(title)})")
    if not desc: E(f"{url}: missing meta description")
    elif len(desc) > 165: W(f"{url}: description {len(desc)} chars")
    elif len(desc) < 70: W(f"{url}: description short ({len(desc)})")
    h1s = re.findall(r"<h1[\s>]", h)
    if len(h1s) != 1: E(f"{url}: {len(h1s)} <h1> tags (want exactly 1)")
    if not is404:
        c = re.search(r'<link rel="canonical" href="(.*?)"', h)
        if not c: E(f"{url}: missing canonical")
        elif c.group(1) != SITE + url: E(f"{url}: canonical {c.group(1)} != {SITE + url}")
        if 'hreflang="en-IN"' not in h: W(f"{url}: no hreflang")
        if 'content="noindex' in h: E(f"{url}: unexpected noindex")
    else:
        if "noindex" not in h: E("/404.html: should be noindex")
    if "%%" in re.sub(r"%[0-9A-Fa-f]{2}", "", h): E(f"{url}: unresolved %%token%%")
    if "@include" in h: E(f"{url}: unresolved @include")
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', h, re.S):
        try:
            data = json.loads(m.group(1))
            if not (data.get("@graph") or data.get("@type")): E(f"{url}: JSON-LD has no @graph/@type")
        except Exception as ex:
            E(f"{url}: invalid JSON-LD ({ex})")
    if not re.search(r"application/ld\+json", h) and not is404: W(f"{url}: no structured data")
    for m in re.finditer(r"<img\b[^>]*>", h):
        if " alt=" not in m.group(0): W(f"{url}: <img> without alt: {m.group(0)[:80]}")
    for m in re.finditer(r'href="(/[^"#?]*)(?:[#?][^"]*)?"', h):
        all_links.add((url, m.group(1)))

for t, n in titles.items():
    if n > 1: E(f"duplicate <title> on {n} pages: {t}")
for d, n in descs.items():
    if n > 1 and d: E(f"duplicate meta description on {n} pages: {d[:70]}")

static = {p.relative_to(ROOT).as_posix() for p in ROOT.rglob("*") if p.is_file()}
for src, href in sorted(all_links):
    target = href if href.endswith("/") else href
    ok = (target in pages) or (target.lstrip("/") in static) or (target.rstrip("/") + "/" in pages)
    if not ok: E(f"{src}: broken internal link {href}")

sm = (ROOT / "sitemap.xml").read_text(encoding="utf-8") if (ROOT / "sitemap.xml").exists() else ""
locs = re.findall(r"<loc>(.*?)</loc>", sm)
for loc in locs:
    path = urlparse(loc).path
    if path not in pages: E(f"sitemap lists a URL that is not built: {loc}")
    if path in private_pages: E(f"{path}: private FullMart page should be excluded from the sitemap")
for url in pages:
    if url != "/404.html" and url not in private_pages and SITE + url not in locs: E(f"page missing from sitemap: {url}")
for need in ("robots.txt", "llms.txt", "site.webmanifest", "img/logo-512.png"):
    if need not in static: E(f"missing {need}")
rb = (ROOT / "robots.txt").read_text(encoding="utf-8") if (ROOT / "robots.txt").exists() else ""
if "Sitemap: " + SITE + "/sitemap.xml" not in rb: E("robots.txt does not reference the sitemap")

print(f"{len(pages)} pages · {len(locs)} sitemap URLs · {len(all_links)} internal links checked")
for w in warns: print("WARN ", w)
for e in errors: print("ERROR", e)
print(f"\n{len(errors)} errors, {len(warns)} warnings")
sys.exit(1 if errors else 0)
