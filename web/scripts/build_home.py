from slashless import slashless  # page URLs have no trailing slash
import json, re, sys
sys.path.insert(0, "scripts")
from work_data import WORK, BY_NAME, live_links, shelf
from seo import CFG, organization, website, faq_ld, HOME_FAQ, json_ld
P = json.load(open('../_assets/home_parts.json', encoding='utf-8'))
# home_parts.json keeps the original markup: bring names, screens and logos up to date
for _k in P:
    for a, b in (("FreshCart", "FreshCuts"), ("Dealker", "Dealkr"), ("work/freshcart-home", "work/freshcuts-app-1"), ("work/freshcart-vendor", "work/freshcuts-app-3"), ("work/dealker-home", "work/dealkr-app-1"),
                 ("work/bakaloo-home", "work/bakaloo-app-1"), ("work/lndry-customer", "work/lndry-app-1"), ("work/lndry-partner", "work/lndry-app-3"), ("work/lndry-website-home", "work/lndry-web"),
                 ("brands/freshcart.webp", "brands/app-freshcuts.webp")):
        P[_k] = P[_k].replace(a, b)
    P[_k] = P[_k].replace('<img class="case__logo case__logo--inv" src="/img/brands/dealker.webp" alt="Dealkr" height="38" loading="lazy" />', '<span class="case__brand"><img src="/img/brands/app-dealkr.webp" alt="" height="30" loading="lazy" />Dealkr</span>')
P['logos'] = re.sub(r'<span class="logo"><img src="/img/brands/dealker.webp"[^>]*></span>', '<span class="logo logo--txt"><img src="/img/brands/app-dealkr.webp" alt="" height="34" loading="lazy" />Dealkr</span>', P['logos'])
_more = "".join(f'<span class="logo logo--txt"><img src="/img/brands/app-{x["img"]}.webp" alt="" height="34" loading="lazy" />{x["name"]}</span>\n          ' for x in WORK if x["store"] and x["name"] not in ("Bakaloo", "FreshCuts", "Dealkr", "LNDRY"))
P['logos'] = P['logos'].replace('<span class="logo logo--word">', _more + '<span class="logo logo--word">', 1)
P['logos'] = P['logos'].replace("Brands we've built, launched &amp; run", "Products &amp; brands we've worked on").replace("Brands we've built, launched and run", "Products and brands we've worked on")
h = P['hero']
h = h.replace('<small>Co-founder &amp; COO · Product &amp; Ops</small>', '<small>Co-founder · COO &amp; Chief Engineer</small>')
h = h.replace('href="#contact" class="btn btn--primary magnetic"', 'href="/contact/" class="btn btn--primary magnetic" data-open-brief').replace('href="#contact"', 'href="/contact/"')
h = re.sub(r'<p class="hero__sub reveal-up">.*?</p>', '<p class="hero__sub reveal-up">Apps, SaaS, AI and the cloud they run on — built by two founders who ship.</p>', h, flags=re.S)
w = P['work'].replace('href="#contact"', 'href="/contact/" data-open-brief')
for a, b in [('#1c3a8a', '#3048ff'), ('#c9a24a', '#ffd23f;--fg:#0e0d0c'), ('#d4a24c', '#c8ff2e;--fg:#0e0d0c'), ('#ff7a00', '#ff7a00;--fg:#0e0d0c')]:
    w = w.replace('--accent:' + a, '--accent:' + b)
w = w.replace('<h2 class="h2 split">Products, <span class="serif">not</span> prototypes.</h2>', '<h2 class="h2 split" data-bot="A few favourites from 150+ projects, each with its own case study. Scroll sideways!">Products, <span class="hl">not prototypes.</span></h2>')
# case cards: real store / website links, and the study link goes to our own project page
w = w.replace('href="https://www.sayanthecoder.in/work/antar"', 'href="https://www.sayanthecoder.in/work/agnix-studio"')
for x in WORK:
    if x.get("study"):
        w = re.sub(r'<div class="case__links">((?:(?!</div>).)*?)<a class="case__study" href="' + re.escape(x["study"]) + r'"[^>]*>.*?</a></div>',
                   lambda m: (live_links(x) if x["store"] else '') + '<div class="case__links">' + m.group(1) + f'<a class="case__study" href="/work/{x["slug"]}/">See the project <span>→</span></a></div>', w, flags=re.S)
w = w.replace('<a class="case__cta" href="https://lndry.in/" target="_blank" rel="noopener">Visit lndry.in <span>', '<a class="case__cta" href="https://wa.me/917074502635?text=Hi%20Shotlin!%20I%20saw%20LNDRY%20and%20want%20to%20build%20something%20like%20it." target="_blank" rel="noopener">Build something like LNDRY <span>')
w = w.replace('class="case__logo" src="/img/brands/lndry-horizontal.webp"', 'class="case__logo case__logo--inv" src="/img/brands/lndry-horizontal.webp"')
# no project counts: the full list lives on /work/
w = w.replace('<span data-work-idx>01</span> / 07 <i>', 'Scroll to explore <i>')
w = re.sub(r'\s*<span class="case__n mono">\d+</span>', '', w)
w = w.replace('Number 08 <span class="serif">could be yours.</span>', 'The next one <span class="serif">could be yours.</span>')
w = w.replace('( 03 ) — Selected work', 'Turning visions into digital reality')
w = re.sub(r'<p class="work__lead">.*?</p>', '<p class="work__lead">Featured from 150+ projects — real apps, dashboards and users across India.</p>', w, flags=re.S)
ring = '''<div class="ring" data-ring>
        <div class="ring__pin" data-ring-pin>
          <p class="mono kicker ring__kick">Turning visions into digital reality</p>
          <h2 class="ring__title" data-bot="150+ products shipped and counting. These are a few — the wheel spins as you scroll."><span class="sr-only">150+ products shipped.</span><span class="ring__vis" aria-hidden="true" data-nosnippet><span class="ring__num"><span class="odo" data-odo-ring></span><i>+</i></span><span class="ring__sub">products <span class="serif">shipped.</span></span></span></h2>
          <div class="ring__stage" aria-hidden="true"><div class="ring__wheel" data-ring-wheel>
          <figure class="rc rc--ph" style="--accent:#7b3fe4"><img src="/img/work/bakaloo-app-1.webp" alt="" loading="lazy" /><figcaption><b>Bakaloo</b><span>Grocery app</span></figcaption></figure>
          <figure class="rc" style="--accent:#7b3fe4"><img src="/img/work/bakaloo-builder.webp" alt="" loading="lazy" /><figcaption><b>Bakaloo HQ</b><span>Storefront builder</span></figcaption></figure>
          <figure class="rc rc--ph" style="--accent:#e5242b"><img src="/img/work/freshcuts-app-1.webp" alt="" loading="lazy" /><figcaption><b>FreshCuts</b><span>Meat &amp; fish delivery</span></figcaption></figure>
          <figure class="rc rc--ph" style="--accent:#e5242b"><img src="/img/work/freshcuts-app-3.webp" alt="" loading="lazy" /><figcaption><b>FreshCuts</b><span>Vendor app</span></figcaption></figure>
          <figure class="rc rc--ph" style="--accent:#3048ff"><img src="/img/work/dealkr-app-1.webp" alt="" loading="lazy" /><figcaption><b>Dealkr</b><span>Marketplace &amp; auctions</span></figcaption></figure>
          <figure class="rc" style="--accent:#5b4cf5"><img src="/img/work/lndry-pos-dashboard.webp" alt="" loading="lazy" /><figcaption><b>LNDRY POS</b><span>Counter POS &amp; GST</span></figcaption></figure>
          <figure class="rc rc--ph" style="--accent:#5b4cf5"><img src="/img/work/lndry-app-1.webp" alt="" loading="lazy" /><figcaption><b>LNDRY</b><span>Laundry app</span></figcaption></figure>
          <figure class="rc rc--ph" style="--accent:#ff7a00"><img src="/img/work/radha-store.webp" alt="" loading="lazy" /><figcaption><b>Radha</b><span>Retail AI</span></figcaption></figure>
          <figure class="rc" style="--accent:#4f7cff"><img src="/img/work/opslin-overview.webp" alt="" loading="lazy" /><figcaption><b>Opslin</b><span>Deploy platform</span></figcaption></figure>
          <figure class="rc" style="--accent:#b5653a"><img src="/img/work/rustbloom.webp" alt="" loading="lazy" /><figcaption><b>Rustbloom</b><span>2.5D game</span></figcaption></figure>
          <figure class="rc" style="--accent:#c8a24a"><img src="/img/work/agnix-website-home.webp" alt="" loading="lazy" /><figcaption><b>Agnix Studio</b><span>Cinematic website</span></figcaption></figure>
          <figure class="rc rc--ph" style="--accent:#c8202f"><img src="/img/work/showpo-app-1.webp" alt="" loading="lazy" /><figcaption><b>Showpo</b><span>Fashion e-commerce</span></figcaption></figure>
          <figure class="rc rc--ph" style="--accent:#ffb800"><img src="/img/work/yatrisathi-app-1.webp" alt="" loading="lazy" /><figcaption><b>Yatri Sathi</b><span>Ride-hailing</span></figcaption></figure>
          <figure class="rc rc--ph" style="--accent:#1d7a4c"><img src="/img/work/tooused-app-2.webp" alt="" loading="lazy" /><figcaption><b>Tooused</b><span>Resale &amp; recycling</span></figcaption></figure>
          <figure class="rc rc--ph" style="--accent:#c9a24a"><img src="/img/work/jimmywax-home.webp" alt="" loading="lazy" /><figcaption><b>Jimmy &amp; Wax</b><span>D2C store app</span></figcaption></figure>
          </div></div>
          <p class="ring__cap mono" data-ring-cap><b data-ring-name>Bakaloo</b> · <span data-ring-type>Grocery app</span></p>
        </div>
      </div>
      '''
w = w.replace('<div class="work__intro">', ring + '<div class="work__intro">', 1)
o = P['opslin'].replace('( 05 ) — Our sister company', 'Our sister company').replace('<h2 class="h2 h2--light split">', '<h2 class="h2 h2--light split" data-bot="Opslin is our sister company. It deploys apps on servers YOU own.">')
o = re.sub(r'<p class="opslin__lead">.*?</p>', '<p class="opslin__lead">Every product needs a home. Connect a Linux VPS you own and go live in about five minutes — domains, SSL, databases, logs and one-click rollback.</p>', o, flags=re.S)
v = P['voices'].replace('<section class="voices" aria-label="Testimonials">', '<section class="voices" data-nosnippet aria-label="Testimonials">\n      <div class="dz" data-doodles="heart,star,heart,chat,spark" aria-hidden="true"></div>').replace('( 07 ) — Kind words', 'Client testimonials').replace('Founders <span class="serif">talk.</span>', 'Happy clients. <span class="serif">Kind words.</span>')
P['stats'] = '''<section class="stats stats--odo" aria-label="Shotlin in numbers">
      <div class="stats__sweep" aria-hidden="true"></div>
      <div class="stat"><b><span class="sr-only">150+</span><span class="stat__v" aria-hidden="true" data-nosnippet><span class="odo" data-odo="150"></span><i>+</i></span></b><p>projects shipped for startups &amp; brands</p></div>
      <div class="stat"><b><span class="sr-only">25</span><span class="stat__v" aria-hidden="true" data-nosnippet><span class="odo" data-odo="25"></span></span></b><p>tools in our everyday stack</p></div>
      <div class="stat"><b><span class="sr-only">4</span><span class="stat__v" aria-hidden="true" data-nosnippet><span class="odo" data-odo="4"></span></span></b><p>cities live: Surat, Hyderabad, Delhi, Pune</p></div>
      <div class="stat"><b><span class="sr-only">About 5</span><span class="stat__v" aria-hidden="true" data-nosnippet>~<span class="odo" data-odo="5"></span><small>min</small></span></b><p>to deploy on Opslin, our own platform</p></div>
    </section>'''
s_ = P['stats'].replace('x', 'x')
h = h.replace('<div class="hero__grid" aria-hidden="true"></div>', '<div class="hero__grid" aria-hidden="true"></div>\n      <div class="dz dz--hero" data-doodles="eyes,spark,code,heart,bolt,cursor" aria-hidden="true"></div>')
h = h.replace('<li><b data-count="7">0</b><span>brands shipped</span></li>', '<li><b><span data-count="150">0</span>+</b><span>projects shipped</span></li>')
h = re.sub(r'\s*<div class="hero__hint[^>]*>.*?</div>', '', h, flags=re.S)
h = h.replace('<span class="tag__icon">❄</span>', '<span class="tag__icon"><img src="/img/founders/sayan_park.webp" alt="" /></span>')
h = h.replace('<span class="tag__icon">🔥</span>', '<span class="tag__icon"><img src="/img/founders/souvik_office.webp" alt="" /></span>')
h = h.replace('<h1 class="hero__title" data-hero-title>', '<h1 class="hero__title" data-hero-title aria-label="Build your startup with Shotlin">')
t = open('scripts/home.tpl.html', encoding='utf-8').read()
for k, val in dict(hero=h, logos=P['logos'], work=w + shelf(), stats=s_, opslin=o, voices=v).items():
    t = t.replace('{{%s}}' % k, val)
t = t.replace('{{ldjson}}', json_ld([organization(), website(), faq_ld(HOME_FAQ)]))
t = re.sub(r'<(span|b) data-count="(\d+)">0</\1>', lambda m: '<%s class="cnt" data-count="%s"><span class="sr-only">%s</span></%s>' % (m.group(1), m.group(2), m.group(2), m.group(1)), t)
t = t.replace('%%wa%%', CFG['wa'])
open('index.html', 'w', encoding='utf-8').write(slashless(t))
print('ok', t.count('{{'))
