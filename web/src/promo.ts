/**
 * FullMart promo pop-up. Appears once per visit after a short delay or some scrolling,
 * on every page except FullMart itself. The button shows a short "opening" moment, then goes to /fullmart/.
 */
import { gsap, reduced, lenis } from "./core";
import { track } from "./track";
import { getRegion, type Region } from "./region";

const SEEN = "shotlin.fm-promo";
const HIDE_MS = 1000 * 60 * 60 * 24; // after a close, stay away for a day
// Phones in the sliding carousel: [image name, label]. Each has a matching /img/fullmart/tile-<name>.webp icon.
const SLIDES = [["grocery", "Grocery"], ["food", "Food"], ["rides", "Rides"], ["medical", "Medical"], ["shop", "Shop"], ["services", "Services"]] as const;

/** Starting price shown in the popup. India: rupees plus GST. Everywhere else: dollars. */
const PRICE = { IN: { amount: "₹5,000", note: "+ 18% GST" }, INTL: { amount: "$104", note: "" } } as const;
const COPY = {
  IN: { badge: "Trending now", text: "Pick what you sell, try the live app, then make it yours with your name, logo and colours. Grocery, food, shop, services, medical and rides." },
  INTL: { badge: "Trending worldwide", text: "Launch your own branded app, wherever your customers are. Choose your stores, try the live app, then make it yours with your name, logo and colours." },
} as const;

/** where slide i sits when slide `cur` is in the middle: left / middle / right, or parked off to a side */
const posOf = (i: number, cur: number, n: number) => {
  let d = (i - cur + n) % n;
  if (d > n / 2) d -= n;
  return d === 0 ? "0" : d === 1 ? "1" : d === -1 ? "-1" : d < 0 ? "hl" : "hr";
};

const skip = () => {
  const p = location.pathname;
  if (p.startsWith("/fullmart") || p.startsWith("/contact")) return true;
  try {
    if (sessionStorage.getItem(SEEN)) return true;
    const until = Number(localStorage.getItem(SEEN) || 0);
    return until > Date.now();
  } catch { return false; }
};

export function initPromo() {
  if (skip()) return;
  void getRegion(); // look the visitor up early so the popup never waits for it
  let shown = false;
  let timer = 0;

  const arm = () => {
    window.removeEventListener("scroll", onScroll);
    window.clearTimeout(timer);
    // wait while the brief modal is open or the loader is still up
    const wait = () => {
      if (document.documentElement.classList.contains("bm-open") || !(window as Window & { __vdone?: boolean }).__vdone) return void window.setTimeout(wait, 800);
      show();
    };
    wait();
  };
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (max > 0 && scrollY > Math.min(max * 0.3, innerHeight * 1.2)) arm();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  timer = window.setTimeout(arm, 14000);

  async function show() {
    if (shown) return;
    shown = true;
    const region = await getRegion();
    try { sessionStorage.setItem(SEEN, "1"); } catch { /* private mode */ }
    track("fullmart_promo_view", { page: location.pathname, region });

    const el = document.createElement("div");
    el.className = "fmp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "fmp-title");
    el.setAttribute("data-nosnippet", "");
    el.innerHTML = `
      <div class="fmp__scrim" data-close></div>
      <div class="fmp__card" data-card>
        <button class="fmp__x" type="button" aria-label="Close" data-close><span></span><span></span></button>
        <div class="fmp__glow" aria-hidden="true"></div>
        <div class="fmp__art" aria-hidden="true">
          <div class="fmp__stage" data-phone data-stage>${SLIDES.map(([k], i) => `<img class="fmp__ph" data-ph data-pos="${posOf(i, 0, SLIDES.length)}" src="/img/fullmart/phone/${k}.webp" alt="" width="340" height="710" ${i === 0 || i === 1 || i === SLIDES.length - 1 ? "" : 'loading="lazy"'} decoding="async" draggable="false" />`).join("")}</div>
          <p class="fmp__chip"><img data-chip-icon src="/img/fullmart/tile-${SLIDES[0][0]}.webp" alt="" width="28" height="28" /><span data-chip-name>${SLIDES[0][1]}</span></p>
          <p class="fmp__dots">${SLIDES.map((_, i) => `<i${i ? "" : ' class="is-on"'}></i>`).join("")}</p>
        </div>
        <div class="fmp__copy">
          <p class="fmp__badge"><i></i>${COPY[region].badge}</p>
          <h2 id="fmp-title" class="fmp__title">Your business.<br /><em>Your app.</em></h2>
          <p class="fmp__text">${COPY[region].text}</p>
          <p class="fmp__price"><span>Starting at</span><b>${PRICE[region].amount}</b><span>/month</span>${PRICE[region].note ? `<em>${PRICE[region].note}</em>` : ""}</p>
          <a class="fmp__cta" href="/fullmart" data-go><span class="fmp__ctabar" aria-hidden="true"></span><span class="fmp__ctalabel" data-label>Try FullMart live <b aria-hidden="true">↗</b></span></a>
          <button class="fmp__later" type="button" data-close>Maybe later</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    document.documentElement.classList.add("fmp-open");
    lenis.stop();

    const card = el.querySelector<HTMLElement>("[data-card]")!;
    const scrim = el.querySelector<HTMLElement>(".fmp__scrim")!;
    const cta = el.querySelector<HTMLAnchorElement>("[data-go]")!;
    const label = el.querySelector<HTMLElement>("[data-label]")!;
    const stage = el.querySelector<HTMLElement>("[data-stage]")!;
    const bar = el.querySelector<HTMLElement>(".fmp__ctabar")!;
    const lastFocus = document.activeElement as HTMLElement | null;
    let leaving = false;

    if (reduced) {
      gsap.set([scrim, card], { opacity: 1 });
    } else {
      gsap.set(scrim, { opacity: 0 });
      gsap.set(card, { opacity: 0, y: 60, scale: 0.88, rotate: -2 });
      gsap.set(stage, { opacity: 0, y: 60, scale: 0.9 });
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .to(scrim, { opacity: 1, duration: 0.5 })
        .to(card, { opacity: 1, y: 0, scale: 1, rotate: 0, duration: 0.9 }, 0.05)
        .to(stage, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "expo.out" }, 0.3)
        .from(el.querySelectorAll(".fmp__copy > *"), { opacity: 0, y: 22, duration: 0.7, stagger: 0.08 }, 0.35);
    }
    // Sliding carousel: the middle phone changes every few seconds; swipe or tap a side phone to move it yourself.
    const phs = [...el.querySelectorAll<HTMLElement>("[data-ph]")];
    const chipIcon = el.querySelector<HTMLImageElement>("[data-chip-icon]")!;
    const chipName = el.querySelector<HTMLElement>("[data-chip-name]")!;
    const dots = [...el.querySelectorAll<HTMLElement>(".fmp__dots i")];
    const n = phs.length;
    let cur = 0;
    const show = (next: number) => {
      cur = (next + n) % n;
      phs.forEach((ph, i) => {
        const was = ph.dataset.pos, pos = posOf(i, cur, n);
        const wraps = (was === "hl" && pos === "hr") || (was === "hr" && pos === "hl");
        if (wraps) { ph.classList.add("fmp--jump"); ph.dataset.pos = pos; void ph.offsetWidth; ph.classList.remove("fmp--jump"); }
        else ph.dataset.pos = pos;
      });
      chipIcon.src = `/img/fullmart/tile-${SLIDES[cur][0]}.webp`;
      chipName.textContent = SLIDES[cur][1];
      dots.forEach((d, i) => d.classList.toggle("is-on", i === cur));
    };
    let cycle = 0;
    const restart = () => { window.clearInterval(cycle); if (!reduced) cycle = window.setInterval(() => show(cur + 1), 2700); };
    restart();
    let startX = 0, moved = false;
    stage.addEventListener("pointerdown", (e) => { startX = e.clientX; moved = false; });
    stage.addEventListener("pointerup", (e) => {
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 28) { moved = true; show(cur + (dx < 0 ? 1 : -1)); restart(); }
    });
    stage.addEventListener("click", (e) => {
      if (moved) return;
      const pos = (e.target as HTMLElement).closest<HTMLElement>("[data-ph]")?.dataset.pos;
      if (pos === "1") { show(cur + 1); restart(); } else if (pos === "-1") { show(cur - 1); restart(); }
    });
    cta.focus({ preventScroll: true });

    const finish = () => {
      window.clearInterval(cycle);
      el.remove();
      document.documentElement.classList.remove("fmp-open");
      lenis.start();
      lastFocus?.focus?.({ preventScroll: true } as FocusOptions);
      document.removeEventListener("keydown", onKey);
    };
    const close = (by: string) => {
      if (leaving) return;
      leaving = true;
      track("fullmart_promo_close", { by });
      try { localStorage.setItem(SEEN, String(Date.now() + HIDE_MS)); } catch { /* ignore */ }
      if (reduced) return finish();
      gsap.timeline({ onComplete: finish })
        .to(card, { opacity: 0, y: 40, scale: 0.94, duration: 0.35, ease: "power2.in" })
        .to(scrim, { opacity: 0, duration: 0.3 }, 0.1);
    };
    const go = (e: Event) => {
      e.preventDefault();
      if (leaving) return;
      leaving = true;
      track("fullmart_promo_click", { page: location.pathname, region });
      cta.classList.add("is-go");
      label.textContent = "Opening FullMart…";
      const href = "/fullmart?utm_source=shotlin&utm_medium=promo&utm_campaign=fullmart_popup";
      if (reduced) { location.href = href; return; }
      gsap.to(bar, { scaleX: 1, duration: 0.9, ease: "power1.inOut" });
      gsap.to(stage, { scale: 1.18, y: -8, duration: 0.9, ease: "power2.inOut" });
      gsap.delayedCall(0.95, () => {
        gsap.to(card, { opacity: 0, scale: 1.06, duration: 0.3, ease: "power2.in", onComplete: () => { location.href = href; } });
      });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close("escape");
      if (e.key === "Tab") {
        const f = [...el.querySelectorAll<HTMLElement>("button, a[href]")];
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    cta.addEventListener("click", go);
    el.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => close(b.classList.contains("fmp__x") ? "x" : "other")));
  }
}
