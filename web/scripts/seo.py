"""Shared SEO/entity helpers for the Shotlin site generators.

Everything that identifies the company (contacts, social profiles, schema entities) lives here
and in web/site.config.json, so a number or link is changed in exactly one place.
"""
import json
import os
from urllib.parse import quote

_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(_ROOT, "site.config.json"), encoding="utf-8"))
S = CFG["social"]

SITE = CFG["site"]
EMAIL = CFG["email"]
WA_NUM = CFG["wa"]
WA = f"https://wa.me/{WA_NUM}"
TEL = CFG["tel"]
WA_DISPLAY = CFG["waDisplay"]
FOUNDER_WA = f"https://wa.me/{CFG['founderWa']}"
FOUNDER_DISPLAY = CFG["founderWaDisplay"]
FOUNDER_TEL = CFG["founderTel"]

ORG_ID = SITE + "/#org"
WEBSITE_ID = SITE + "/#website"
SAYAN_ID = SITE + "/about/#sayan"
SOUVIK_ID = SITE + "/about/#souvik"

TODAY = "2026-11-16"          # last content update (sitemap lastmod, dateModified)
FIRST_PUBLISHED = "2026-11-15"


def wa_link(text: str = "") -> str:
    return f"{WA}?text={quote(text)}" if text else WA


def gmail(subject: str, body: str = "") -> str:
    """Gmail compose window with To / Subject / Body already filled in."""
    return f"https://mail.google.com/mail/?view=cm&fs=1&to={quote(EMAIL)}&su={quote(subject)}&body={quote(body)}"


def mailto(subject: str, body: str = "") -> str:
    return f"mailto:{EMAIL}?subject={quote(subject)}&body={quote(body)}"


SERVICES = [
    ("mobile-app-development-kolkata", "Mobile app development"),
    ("flutter-app-development", "Flutter app development"),
    ("saas-development", "SaaS & web platform development"),
    ("ai-agent-development", "AI agent & automation development"),
    ("devops-cloud-deployment", "DevOps & cloud deployment"),
    ("website-development-seo", "Website development & SEO"),
]

KNOWS_ABOUT = [
    "Mobile app development", "Flutter", "Android app development", "iOS app development", "SaaS development",
    "Next.js", "Node.js", "AI agents", "WhatsApp automation", "Model Context Protocol (MCP)", "DevOps",
    "Docker", "VPS deployment", "Quick commerce apps", "Marketplace apps", "Website development", "Technical SEO",
]


def person_sayan() -> dict:
    return {
        "@type": "Person", "@id": SAYAN_ID, "name": "Sayan Mondal", "jobTitle": "Founder",
        "description": "Founder of Shotlin and Opslin. Leads engineering, cloud infrastructure and DevOps.",
        "url": S["sayanSite"], "image": SITE + "/img/founders/sayan_park.webp",
        "sameAs": [S["sayanSite"], S["sayanLinkedin"], S["sayanInstagram"]],
        "worksFor": [{"@id": ORG_ID}, {"@type": "Organization", "name": "Opslin", "url": S["opslin"]}],
        "knowsAbout": ["DevOps", "Cloud infrastructure", "Next.js", "Flutter", "Go", "Docker", "AI agents"],
    }


def person_souvik() -> dict:
    return {
        "@type": "Person", "@id": SOUVIK_ID, "name": "Souvik", "jobTitle": "Co-founder, COO & Chief Engineer",
        "description": "Co-founder, COO and chief engineer of Shotlin. Leads product, delivery and engineering.",
        "url": S["souvikSite"], "image": SITE + "/img/founders/souvik_office.webp",
        "alternateName": "Souvik the Coder",
        "sameAs": [S["souvikSite"], S["souvikLinkedin"], S["souvikInstagram"], S["souvikGithub"]],
        "worksFor": [{"@id": ORG_ID}, {"@type": "Organization", "name": "Opslin", "url": S["opslin"]}],
        "knowsAbout": ["Flutter", "Product engineering", "AI agents", "MCP", "System architecture", "Operations"],
    }


def organization(full_founders: bool = True) -> dict:
    return {
        "@type": ["Organization", "ProfessionalService"], "@id": ORG_ID,
        "name": "Shotlin", "alternateName": ["Shotlin Studio", "Shotlin Official"],
        "url": SITE + "/", "logo": {"@type": "ImageObject", "url": SITE + "/img/logo-512.png", "width": 512, "height": 512},
        "image": SITE + "/img/hero/og.jpg",
        "description": "Shotlin is a product studio in Kolkata, India that designs and builds mobile apps, SaaS platforms, websites, AI agents and the cloud infrastructure behind them for startups and brands.",
        "slogan": "Build your startup with founders who ship.",
        "email": EMAIL, "telephone": "+91-70745-02635",
        "address": {"@type": "PostalAddress", "addressLocality": "Kolkata", "addressRegion": "West Bengal", "addressCountry": "IN"},
        "areaServed": [{"@type": "Country", "name": "India"}, {"@type": "AdministrativeArea", "name": "Worldwide"}],
        "foundingLocation": {"@type": "Place", "name": "Kolkata, West Bengal, India"},
        "founder": [person_sayan(), person_souvik()] if full_founders else [{"@id": SAYAN_ID}, {"@id": SOUVIK_ID}],
        "sameAs": [S["linkedin"], S["instagram"], S["sayanSite"] + "work/shotlin"],
        "knowsAbout": KNOWS_ABOUT,
        "contactPoint": [
            {"@type": "ContactPoint", "contactType": "sales", "telephone": "+91-70745-02635", "email": EMAIL,
             "availableLanguage": ["English", "Hindi", "Bengali"], "areaServed": "IN"},
        ],
        "hasOfferCatalog": {
            "@type": "OfferCatalog", "name": "Shotlin services",
            "itemListElement": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": n, "url": f"{SITE}/services/{s}/"}} for s, n in SERVICES],
        },
    }


def website() -> dict:
    return {"@type": "WebSite", "@id": WEBSITE_ID, "url": SITE + "/", "name": "Shotlin", "alternateName": ["Shotlin Studio", "shotlin.in"],
            "inLanguage": "en-IN", "publisher": {"@id": ORG_ID}}


HOME_FAQ = [
    ("How long does it take to deliver a launch kit?", "A launch kit starts from a product we have already shipped, so most of the time goes into your branding, content, integrations and store review. You get a written timeline after the first call."),
    ("Do you hand over the complete source code?", "Yes. You own the code, the accounts and the servers. We deploy on infrastructure in your name."),
    ("Launch kit or custom build — what is the difference?", "A launch kit is a proven product adapted to your brand: faster and more affordable. A custom build is designed and engineered from scratch around a unique idea."),
    ("Do you provide maintenance after launch?", "Yes. We monitor, update and keep improving your product, deployed through Opslin on servers you own."),
    ("Which technologies do you use?", "Flutter for Android and iOS; Next.js, React and Node.js for web; Go and Docker for infrastructure; RAG, MCP and LLM tooling for AI."),
]


def faq_ld(items) -> dict:
    return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}


def service_ld(name: str, slug: str, desc: str) -> dict:
    return {"@type": "Service", "name": name, "serviceType": name, "description": desc, "url": f"{SITE}/services/{slug}/",
            "provider": {"@id": ORG_ID}, "areaServed": [{"@type": "Country", "name": "India"}, {"@type": "AdministrativeArea", "name": "Worldwide"}]}


def json_ld(graph: list) -> str:
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(",", ":")) + "</script>"
