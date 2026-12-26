"""Projects with a public link: one entry = one /work/<slug>/ page, one row on /work/, one tile on the home shelf.

Facts here come from the live store listings and websites. `dl` is the Google Play install badge (checked 2026-12).
Never put demo logins or passwords in this file: it is published. Visitors ask for demo access on WhatsApp instead.
"""
PLAY = "https://play.google.com/store/apps/details?id="


def play(pkg: str, label: str) -> tuple[str, str, str]:
    return ("play", label, PLAY + pkg)


def web(url: str, label: str = "Visit website") -> tuple[str, str, str]:
    return ("web", label, url)


WORK = [
    dict(slug="bakaloo", name="Bakaloo", cat="Grocery & quick commerce", place="Surat, India", accent="#7b3fe4", filt="apps platforms web",
         title="Bakaloo — Grocery Delivery App & Website | Shotlin", dl="",
         tag="Groceries from local stores, minutes away.",
         answer="Bakaloo is a grocery quick-commerce platform from Surat. Shoppers order vegetables, dairy and daily essentials in the app, while the team runs campaigns, coverage zones and live orders from one dashboard. Its website also serves bulk and wholesale vegetable buyers.",
         points=["Customer app with fast local delivery.", "Storefront builder for campaigns and collections.", "Live coverage maps and activity for operations.", "Website for bulk and wholesale orders."],
         feats=[("bolt", "Fast delivery", "A delivery promise shown up front, set by location."), ("layout", "Storefront builder", "Banners, collections and festive themes without code."), ("map", "Coverage zones", "Draw delivery areas and slots on a live map."),
                ("truck", "Order tracking", "Active, delivered and cancelled orders in one place."), ("tag", "Offers", "Free-delivery nudges, price drops and coupons."), ("globe", "Bulk website", "Quote requests and WhatsApp enquiries for businesses.")],
         links=[play("com.bakaloo.india", "Customer app"), web("https://www.bakaloo.in/")],
         shots=[("bakaloo-app-1", "Bakaloo app home"), ("bakaloo-web", "bakaloo.in"), ("bakaloo-app-2", "Bakaloo categories"), ("bakaloo-builder", "dash · storefront builder"), ("bakaloo-app-3", "Bakaloo fresh vegetables"), ("bakaloo-coverage", "dash · coverage map")],
         study="https://souvikthecoder.in/work/bakaloo/", kit="grocery-delivery"),
    dict(slug="freshcuts", name="FreshCuts", cat="Meat & seafood delivery", place="India", accent="#d81f26", filt="apps platforms web",
         title="FreshCuts — Meat & Seafood Delivery Apps | Shotlin", dl="",
         tag="Chicken, mutton and fish, cut the way you like it.",
         answer="FreshCuts is a fresh meat and seafood delivery platform made of three connected apps and a website. Customers choose the cut and weight, vendors supply stores and track every step from cleaning to dispatch, and riders accept orders and see their earnings.",
         points=["Customer app with cut and weight selection.", "Vendor app for supply requests and earnings.", "Rider app with offers, cash and payouts.", "Shopping website at freshcuts.in."],
         feats=[("box", "Choose your cut", "Pick the size, cut and weight before adding to cart."), ("users", "B2C and B2B", "Switch between home orders and bulk buying."), ("store", "Vendor supply flow", "Requests, fixed offers and step-by-step status."),
                ("truck", "Rider app", "Delivery offers, distance and earnings before accepting."), ("receipt", "Clear payouts", "Fees, bonuses, tips and cash collected."), ("chart", "Performance", "Ratings, on-time record and monthly earnings.")],
         links=[play("in.freshcuts.app", "Customer app"), play("com.freshcuts.vendor", "Vendor app"), play("com.freshcuts.rider", "Rider app"), web("https://freshcuts.in/home")],
         shots=[("freshcuts-app-1", "FreshCuts app home"), ("freshcuts-app-3", "FreshCuts vendor app"), ("freshcuts-app-2", "FreshCuts product page"), ("freshcuts-app-4", "FreshCuts rider earnings")],
         study="https://souvikthecoder.in/work/freshcart/", kit="fresh-delivery", demo=True),
    dict(slug="dealkr", name="Dealkr", cat="Electronics marketplace", place="India", accent="#1f3fd6", filt="apps platforms web",
         title="Dealkr — Electronics Marketplace App & Website | Shotlin", dl="",
         tag="Buy, sell, bid and repair. All in one app.",
         answer="Dealkr is a multi-vendor marketplace for phones and electronics. Shoppers buy new and used devices, sell or exchange old phones, bid in auctions and book repairs. A separate vendor app covers orders, wholesale stock, auctions, repair jobs and payouts.",
         points=["Shop, sell, exchange, bid and repair.", "Vendor app with B2B stock and payouts.", "Full shopping website at dealkr.com.", "Admin panel for sellers, orders and payouts."],
         feats=[("tag", "Shop and exchange", "New and used devices with old-phone exchange value."), ("gavel", "Live auctions", "Customers and verified vendors bid in real time."), ("wrench", "Repair booking", "Describe the fault, pick a shop, track the job."),
                ("store", "Vendor app", "Orders, products, campaigns, wallet and payouts."), ("receipt", "B2B marketplace", "Wholesale stock with GST invoices."), ("shield", "Seller checks", "KYC and listing review before anything goes live.")],
         links=[play("com.dealkr.app", "Customer app"), play("com.dealkr.dealkr_vendor", "Vendor app"), web("https://dealkr.com/home")],
         shots=[("dealkr-app-1", "Dealkr app home"), ("dealkr-web", "dealkr.com"), ("dealkr-app-2", "Dealkr phone repair"), ("dealkr-app-3", "Dealkr sell your phone"), ("dealkr-app-4", "Dealkr vendor app")],
         study="https://souvikthecoder.in/work/dealker/", kit="marketplace", demo=True),
    dict(slug="lndry", name="LNDRY", cat="Laundry marketplace & POS", place="Pune, India", accent="#6246ea", filt="apps platforms web",
         title="LNDRY — Laundry App, POS & Admin System | Shotlin", dl="",
         tag="Laundry pickup, billing and delivery in one system.",
         answer="LNDRY is a complete laundry management system. Customers book pickups from nearby laundries, partners run their shop from an app, the counter POS handles walk-in billing and GST, and an admin dashboard keeps every order visible.",
         points=["Customer app for pickup and tracking.", "Partner app for orders and billing.", "Counter POS with GST-ready finance.", "Marketing website at lndry.in."],
         feats=[("phone", "Easy booking", "Compare laundries, choose a service and schedule pickup."), ("store", "Partner app", "Accept orders, bill walk-ins and watch daily revenue."), ("receipt", "Counter POS", "Bookings, tags, payments and GST reports."),
                ("layout", "Admin dashboard", "Vendors, exceptions, payments and assignments."), ("bell", "Live alerts", "Partners hear about every new order at once."), ("globe", "SEO website", "Service and city pages that bring in customers.")],
         links=[play("com.lndry.app", "Customer app"), play("com.lndry.partner", "Partner app"), web("https://lndry.in/")],
         shots=[("lndry-app-1", "LNDRY app home"), ("lndry-pos-dashboard", "pos · dashboard"), ("lndry-app-3", "LNDRY partner app"), ("lndry-web", "lndry.in"), ("lndry-app-2", "LNDRY explore services"), ("lndry-pos-finance", "pos · finance"), ("lndry-app-4", "LNDRY partner orders")],
         study="https://souvikthecoder.in/work/lndry/", kit="laundry-pos", demo=True),
    dict(slug="yatri-sathi", name="Yatri Sathi", cat="Ride-hailing platform", place="West Bengal, India", accent="#ffb800", fg="#0e0d0c", filt="apps platforms web",
         title="Yatri Sathi — Ride-Hailing App Project | Shotlin", dl="5M+",
         tag="Book a cab with zero commission.",
         answer="Yatri Sathi is a ride-hailing platform published by the Government of West Bengal. Riders book cabs, bikes, rentals and shuttles with transparent fares, and pay drivers directly. A dedicated driver app handles requests, preferences and daily earnings.",
         points=["Rider app for cabs, bikes and shuttles.", "Driver app with direct payment.", "SOS and in-ride safety tools.", "Clear rate card before every trip."],
         feats=[("map", "Live booking", "Pickup, destination and driver arrival on the map."), ("card", "Direct payment", "Riders pay drivers directly, without commission."), ("shield", "Safety tools", "SOS, audio recording and a safety team call-back."),
                ("truck", "Shuttle booking", "Seats on fixed city routes, booked in the app."), ("receipt", "Open rate card", "Base fare, per-km and waiting charges up front."), ("chart", "Driver app", "Ride requests, preferences, points and earnings.")],
         links=[play("in.juspay.jatrisaathi", "Rider app"), play("in.juspay.jatrisaathidriver", "Driver app"), web("https://yatrisathi.in/")],
         shots=[("yatrisathi-app-1", "Yatri Sathi rider app"), ("yatrisathi-web", "yatrisathi.in"), ("yatrisathi-app-3", "Yatri Sathi driver requests"), ("yatrisathi-app-2", "Yatri Sathi emergency help"), ("yatrisathi-app-4", "Yatri Sathi driver points")], img="yatrisathi"),
    dict(slug="showpo", name="Showpo", cat="Fashion e-commerce", place="Worldwide", accent="#c8202f", filt="apps web",
         title="Showpo — Fashion E-commerce App Project | Shotlin", dl="100K+",
         tag="New styles, dropping weekly.",
         answer="Showpo is an online women's fashion store with a shopping app and an international website. Shoppers browse weekly arrivals, save favourites to wishlists, check out in a few taps and manage orders, returns and rewards from their account.",
         points=["Shopping app with weekly new arrivals.", "Wishlists, filters and quick view.", "Bag and express checkout.", "Orders, returns and rewards."],
         feats=[("spark", "New arrivals", "Edits and collections that refresh every week."), ("tag", "Filter and sort", "Thousands of products, narrowed down fast."), ("gift", "Wishlists", "Save looks and move them to the bag later."),
                ("card", "Quick checkout", "Express and pay-later options at the bag."), ("truck", "Order tracking", "Follow a parcel from the account screen."), ("receipt", "Returns", "Create a return without contacting support.")],
         links=[play("com.showpo.showpo", "Shopping app"), web("https://www.showpo.com/row/")],
         shots=[("showpo-app-1", "Showpo app home"), ("showpo-web", "showpo.com"), ("showpo-app-2", "Showpo product page"), ("showpo-app-4", "Showpo wishlist"), ("showpo-app-3", "Showpo bag")]),
    dict(slug="indyx", name="Indyx", cat="Digital wardrobe", place="Worldwide", accent="#c9b89c", fg="#0e0d0c", filt="apps web",
         title="Indyx — Digital Wardrobe App Project | Shotlin", dl="100K+",
         tag="Your whole closet, in your pocket.",
         answer="Indyx is a digital wardrobe app. People add the clothes they own from photos, emails or links, plan outfits on a calendar, and see what they actually wear. They can also share looks with friends or work with a personal stylist.",
         points=["Digitise a closet from photos or links.", "Outfit boards and a wear calendar.", "Cost-per-wear and usage insights.", "Styling by friends or real stylists."],
         feats=[("scan", "Capture items", "Photos, order emails and product links become items."), ("layout", "Outfit boards", "Mix pieces on a free-form moodboard."), ("pulse", "Wear calendar", "Schedule looks and log what was worn."),
                ("chart", "Closet insights", "Usage, cost per wear and most-worn pieces."), ("users", "Styled by friends", "Share a closet and get outfit ideas."), ("chat", "Personal stylists", "Lookbooks made by a professional.")],
         links=[play("com.indyx.android", "Wardrobe app"), web("https://www.myindyx.com/")],
         shots=[("indyx-app-1", "Indyx closet"), ("indyx-web", "myindyx.com"), ("indyx-app-2", "Indyx outfit calendar"), ("indyx-app-3", "Indyx usage insights"), ("indyx-app-4", "Indyx outfits")]),
    dict(slug="anveshan", name="Anveshan", cat="D2C food e-commerce", place="India", accent="#0f5c4a", filt="apps web",
         title="Anveshan — D2C Food E-commerce Project | Shotlin", dl="100K+",
         tag="Pure food, straight from the source.",
         answer="Anveshan is a direct-to-consumer food brand selling A2 ghee, wood-pressed oils, atta and superfoods. Its app and website bring the catalogue, seasonal sales, loyalty rewards and every common Indian payment method into one simple store.",
         points=["Store app and website for one brand.", "Seasonal sales and combo offers.", "UPI, cards, wallets and COD.", "Loyalty coins and reviews."],
         feats=[("leaf", "Clear catalogue", "Ghee, oils, atta, superfoods and combos."), ("card", "Every payment mode", "UPI, net banking, wallets, cards and cash."), ("gift", "Loyalty", "Coins earned and redeemed at checkout."),
                ("tag", "Sale events", "Codes and prepaid offers across the store."), ("chat", "Shopping assistant", "Answers on products and orders while browsing."), ("users", "Social proof", "Customer reviews right beside the products.")],
         links=[play("com.anveshan", "Shopping app"), web("https://www.anveshan.farm/")],
         shots=[("anveshan-app-2", "Anveshan app home"), ("anveshan-web", "anveshan.farm"), ("anveshan-app-1", "Anveshan mobile store")]),
    dict(slug="aapka-bazar", name="Aap Ka Bazar", cat="Online grocery", place="Delhi, India", accent="#ffe600", fg="#0e0d0c", filt="apps web",
         title="Aap Ka Bazar — Online Grocery App Project | Shotlin", dl="100K+",
         tag="The monthly grocery shop, at wholesale prices.",
         answer="Aap Ka Bazar is an online supermarket for monthly household shopping in Delhi. The app and website carry staples, snacks, home care and kitchenware from well-known brands, with wallet cashback and location-based delivery.",
         points=["Full supermarket catalogue.", "Location-based stock and delivery.", "Wallet cashback on essentials.", "App and website, one store."],
         feats=[("box", "Big catalogue", "Staples, snacks, home care and kitchenware."), ("map", "Local stock", "Products and delivery follow the pincode."), ("card", "Wallet cashback", "Offer prices after cashback, shown on the card."),
                ("scan", "Fast search", "Find a brand or product in seconds."), ("gift", "Festive aisles", "Seasonal collections for parties and gifting."), ("truck", "Quick delivery", "Everyday essentials brought to the door.")],
         links=[play("co.aapkabazar.app", "Grocery app"), web("https://aapkabazar.co/")],
         shots=[("aapkabazar-app-1", "Aap Ka Bazar mobile store"), ("aapkabazar-web", "aapkabazar.co"), ("aapkabazar-app-2", "Aap Ka Bazar cashback offers")], img="aapkabazar"),
    dict(slug="smart-basket", name="Smart Basket", cat="Grocery delivery", place="Bathinda & Mansa, Punjab", accent="#12301f", filt="apps web",
         title="Smart Basket — Grocery Delivery App Project | Shotlin", dl="",
         tag="Every aisle, one tap away.",
         answer="Smart Basket is a grocery delivery service for Bathinda and Mansa in Punjab. Customers order daily essentials from the nearest store, see MRP and savings on every item, and pay in cash when the order arrives.",
         points=["Delivery from the nearest store.", "Every aisle, organised by category.", "MRP and savings on each item.", "Cash on delivery checkout."],
         feats=[("bolt", "Groceries in minutes", "The delivery time sits at the top of the app."), ("layout", "Themed storefronts", "Wedding, kids, fitness and beauty shops."), ("scan", "Instant search", "Search by product or brand."),
                ("tag", "Honest prices", "MRP, discount and savings, taxes included."), ("box", "Smart cart", "Free-delivery progress and easy add-ons."), ("card", "Cash on delivery", "Pay when the order reaches the door.")],
         links=[play("com.smartbasket.grocery", "Grocery app"), web("https://www.thesmartbasket.co.in/")],
         shots=[("smartbasket-app-1", "Smart Basket app home"), ("smartbasket-web", "thesmartbasket.co.in"), ("smartbasket-app-2", "Smart Basket staples aisle"), ("smartbasket-app-3", "Smart Basket cart")], img="smartbasket"),
    dict(slug="tooused", name="Tooused", cat="Resale & recycling", place="India", accent="#1d7a4c", filt="apps web",
         title="Tooused — Clothes Resale & Recycling App | Shotlin", dl="100K+",
         tag="Old clothes out. Rewards in.",
         answer="Tooused helps people in India sell, donate and recycle old clothes. They book a doorstep pickup in the app, earn credits for what they give, and spend those credits on everyday products or gift cards in the swap store.",
         points=["Doorstep pickup for old clothes.", "Credits for every bag given.", "Swap store and gift cards.", "Bag tracking on the website."],
         feats=[("truck", "Doorstep pickup", "Pick a bag size and a time, then hand it over."), ("gift", "Credits", "Every pickup adds credits to the wallet."), ("store", "Swap store", "Spend credits on household products."),
                ("leaf", "Impact view", "See how much was kept out of landfill."), ("card", "Gift cards", "Turn credits into popular gift cards."), ("map", "Bag tracking", "Follow a give-back bag online.")],
         links=[play("com.tooused.app", "Resale app"), web("https://tooused.com/")],
         shots=[("tooused-app-1", "Tooused app home"), ("tooused-web", "tooused.com"), ("tooused-app-2", "Tooused swap store"), ("tooused-app-3", "Tooused categories")]),
]

for _w in WORK:
    _w.setdefault("img", _w["slug"])      # /img/brands/app-<img>.webp and /img/scene/<img>.webp
    _w.setdefault("fg", "#fff")
    _w["n_live"] = len(_w["links"])

BY_NAME = {w["name"]: w for w in WORK}

ICON = {"play": "M5 3.2v17.6c0 .7.8 1.1 1.4.7l13.4-8.8c.5-.3.5-1.1 0-1.4L6.4 2.5C5.8 2.1 5 2.5 5 3.2z",
        "web": "M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zm6.9 8.5h-3.2a15 15 0 0 0-1.3-5.6A7.5 7.5 0 0 1 18.9 11zM12 4.6c.7.9 1.6 3 1.8 6.4h-3.6c.2-3.4 1.1-5.5 1.8-6.4zM9.6 5.4A15 15 0 0 0 8.3 11H5.1a7.5 7.5 0 0 1 4.5-5.6zM5.1 13h3.2c.1 2.3.6 4.2 1.3 5.6A7.5 7.5 0 0 1 5.1 13zm6.9 6.4c-.7-.9-1.6-3-1.8-6.4h3.6c-.2 3.4-1.1 5.5-1.8 6.4zm2.4-.8c.7-1.4 1.2-3.3 1.3-5.6h3.2a7.5 7.5 0 0 1-4.5 5.6z"}


def live_links(w: dict, cls: str = "") -> str:
    """Row of store / website pills."""
    out = ""
    for kind, label, url in w["links"]:
        where = "on Google Play" if kind == "play" else "(opens website)"
        out += (f'<a class="lv lv--{kind}" href="{url.replace("&", "&amp;")}" target="_blank" rel="noopener" aria-label="{w["name"]}: {label} {where}">'
                f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{ICON[kind]}"/></svg>{label}</a>')
    return f'<div class="lvs {cls}">{out}</div>'


def shelf() -> str:
    """Home page: one tile per live product, with its real app screen."""
    tiles = ""
    for w in WORK:
        first = w["shots"][0]
        tiles += f"""
        <a class="tile" href="/work/{w['slug']}/" style="--accent:{w['accent']};--fg:{w['fg']}">
          <span class="tile__top"><img class="tile__ico" src="/img/brands/app-{w['img']}.webp" alt="" loading="lazy" /><i aria-hidden="true">↗</i></span>
          <span class="tile__txt"><b>{w['name']}</b><small>{w['cat'].replace('&', '&amp;')}</small></span>
          <span class="tile__ph"><img src="/img/work/{first[0]}.webp" alt="{first[1]}" loading="lazy" /></span>
        </a>"""
    return f"""
    <!-- ============ SHELF: live products (scripts/work_data.py) ============ -->
    <section class="shelf" id="live" data-shelf aria-label="Live products">
      <div class="sec-head">
        <p class="mono kicker">Live right now</p>
        <h2 class="h2 split" data-bot="Tap any app. Every one has a live store link or website you can open.">Don't take our word. <span class="hl">Open the apps.</span></h2>
        <p class="sec-head__sub">Fashion, groceries, rides, resale and laundry. Each project has real store links, so you can try it yourself.</p>
      </div>
      <div class="shelf__grid">{tiles}
        <a class="tile tile--you" href="/contact/" data-open-brief>
          <span class="tile__top"><span class="tile__plus" aria-hidden="true">+</span></span>
          <span class="tile__txt"><b>Your app</b><small>Start the next one with us</small></span>
        </a>
      </div>
      <p class="shelf__more"><a class="link-arrow" href="/work/">See all our work <span>→</span></a></p>
    </section>
"""
