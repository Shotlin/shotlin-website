/**
 * FullMart promo pop-up. Appears once per visit after a short delay or some scrolling,
 * on every page except FullMart itself. The button shows a short "opening" moment, then goes to /fullmart/.
 */
import { gsap, reduced, lenis } from "./core";
import { track } from "./track";

const SEEN = "shotlin.fm-promo";
const HIDE_MS = 1000 * 60 * 60 * 24; // after a close, stay away for a day
const TILES = [
  ["grocery", "Grocery"], ["food", "Food"], ["shop", "Shop"],
  ["services", "Services"], ["medical", "Medical"], ["rides", "Rides"],
] as const;

const SCREENS = ["grocery", "food", "rides", "medical", "shop"] as const;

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

  function show() {
    if (shown) return;
    shown = true;
    try { sessionStorage.setItem(SEEN, "1"); } catch { /* private mode */ }
    track("fullmart_promo_view", { page: location.pathname });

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
          ${TILES.map(([k, l], i) => `<figure class="fmp__tile fmp__tile--${i + 1}" data-tile><img src="/img/fullmart/tile-${k}.webp" alt="" width="84" height="84" loading="lazy" /><figcaption>${l}</figcaption></figure>`).join("")}
          <div class="fmp__phone" data-phone><i class="fmp__notch"></i><div class="fmp__screen">${SCREENS.map((k, i) => `<img class="fmp__shot${i ? "" : " is-on"}" src="/img/fullmart/app/${k}.webp" alt="" width="440" height="952" ${i ? 'loading="lazy"' : ""} />`).join("")}</div></div>
        </div>
        <div class="fmp__copy">
          <p class="fmp__badge"><i></i>Trending now</p>
          <h2 id="fmp-title" class="fmp__title">Your business.<br /><em>Your app.</em></h2>
          <p class="fmp__text">Pick what you sell, try the live app, then make it yours with your name, logo and colours. Grocery, food, shop, services, medical and rides.</p>
          <a class="fmp__cta" href="/fullmart/" data-go><span class="fmp__ctabar" aria-hidden="true"></span><span class="fmp__ctalabel" data-label>Try FullMart live <b aria-hidden="true">↗</b></span></a>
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
    const tiles = el.querySelectorAll<HTMLElement>("[data-tile]");
    const bar = el.querySelector<HTMLElement>(".fmp__ctabar")!;
    const lastFocus = document.activeElement as HTMLElement | null;
    let leaving = false;

    if (reduced) {
      gsap.set([scrim, card], { opacity: 1 });
    } else {
      gsap.set(scrim, { opacity: 0 });
      gsap.set(card, { opacity: 0, y: 60, scale: 0.88, rotate: -2 });
      gsap.set(tiles, { opacity: 0, y: 40, scale: 0.6 });
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .to(scrim, { opacity: 1, duration: 0.5 })
        .to(card, { opacity: 1, y: 0, scale: 1, rotate: 0, duration: 0.9 }, 0.05)
        .to(tiles, { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.07, ease: "back.out(1.6)" }, 0.3)
        .from(el.querySelectorAll(".fmp__copy > *"), { opacity: 0, y: 22, duration: 0.7, stagger: 0.08 }, 0.35);
      tiles.forEach((t, i) => gsap.to(t, { y: i % 2 ? 7 : -7, rotate: i % 2 ? 2 : -2, duration: 2.4 + i * 0.25, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 1 + i * 0.1 }));
    }
    const shots = el.querySelectorAll<HTMLElement>(".fmp__shot");
    let shot = 0;
    const cycle = reduced ? 0 : window.setInterval(() => {
      shots[shot].classList.remove("is-on");
      shot = (shot + 1) % shots.length;
      shots[shot].classList.add("is-on");
    }, 2400);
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
      gsap.killTweensOf(tiles);
      gsap.timeline({ onComplete: finish })
        .to(card, { opacity: 0, y: 40, scale: 0.94, duration: 0.35, ease: "power2.in" })
        .to(scrim, { opacity: 0, duration: 0.3 }, 0.1);
    };
    const go = (e: Event) => {
      e.preventDefault();
      if (leaving) return;
      leaving = true;
      track("fullmart_promo_click", { page: location.pathname });
      cta.classList.add("is-go");
      label.textContent = "Opening FullMart…";
      const href = "/fullmart/?utm_source=shotlin&utm_medium=promo&utm_campaign=fullmart_popup";
      if (reduced) { location.href = href; return; }
      gsap.to(bar, { scaleX: 1, duration: 0.9, ease: "power1.inOut" });
      gsap.to(el.querySelector("[data-phone]"), { scale: 1.25, duration: 0.9, ease: "power2.inOut" });
      gsap.to(tiles, { y: -30, opacity: 0, scale: 0.8, duration: 0.7, stagger: 0.04, ease: "power2.in", overwrite: true });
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
