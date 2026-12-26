import { useEffect, useRef, useState } from "react";

import s from "./software.module.css";

const lines = [
  ["", "Hi! Tap me for tips.", "Let’s try a wash order."],
  ["demo", "Try the dashboard tabs.", "Check today’s revenue."],
  ["tracking", "Which shirt is Meera’s?", "Check the tag number!"],
  ["pos", "Add a shirt to the bill.", "Watch the total change."],
  ["mobile", "Swipe the phone screen.", "Try the next screen."],
  ["pickup", "Let’s book a pickup.", "Follow the bag home."],
  ["features", "Where’s the order now?", "Follow the ticket."],
  ["handover", "I found it on rack B4!", "Check the balance first."],
  ["closing", "We’re ₹100 short!", "Try counting again."],
  ["plans", "₹499 a month.", "See what’s included."],
  ["compare", "What does your shop need?", "Check the plans below."],
  ["faq", "Still have a question?", "Chat with us on WhatsApp."],
  ["support", "Want a personal demo?", "Ask us on WhatsApp."],
];

export function Traveller({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [section, setSection] = useState(0);
  const [extra, setExtra] = useState(false);
  // A streamed page can mount after the browser's first fragment lookup.
  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.closest("[data-reading]")) return;
    const frame = requestAnimationFrame(() =>
      target.scrollIntoView({ behavior: "instant" }),
    );
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    const guide = ref.current!;
    guide.dataset.ready = "true";
    const root = guide.parentElement!;
    const area = root.querySelector<HTMLElement>("[data-reading]")!;
    const origin = root.querySelector<HTMLElement>("[data-origin]")!;
    origin.style.visibility = "hidden";
    const stops = lines.map(([id]) =>
      id ? document.getElementById(id)! : origin,
    );
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 1100px)");
    let frame = 0,
      current = -1,
      drift = 0,
      timer = 0;
    let positions: Array<{ top: number; bottom: number }> = [];
    let walkWidth = 0;
    function measure() {
      const y = compact.matches ? area.scrollTop : scrollY;
      positions = stops.map((node) => {
        const box = node.getBoundingClientRect();
        return { top: box.top + y, bottom: box.bottom + y };
      });
      walkWidth = Math.max(
        0,
        guide.clientWidth - guide.firstElementChild!.clientWidth - 10,
      );
      schedule();
    }
    function render() {
      frame = 0;
      const mobile = compact.matches;
      const still = paused || reduce.matches;
      const h = mobile ? area.clientHeight : innerHeight;
      const w = document.documentElement.clientWidth;
      const y = mobile ? area.scrollTop : scrollY;
      let active = 0,
        top = 0,
        end = 0;
      for (let i = 1; i < stops.length; i++) {
        const rect = positions[i];
        if (rect.top > y + h * 0.46) break;
        active = i;
        top = rect.top - y;
        end = rect.bottom - y;
      }
      if (current !== active) {
        current = active;
        setSection(active);
        setExtra(false);
      }
      const progress = Math.max(
        0,
        Math.min(1, (h * 0.46 - top) / Math.max(1, end - top)),
      );
      const right = active % 2 === 1;
      const travel = right ? 1 - progress : progress;

      if (mobile) {
        const t = still
          ? 0
          : Math.max(0, Math.min(1, (active ? travel : 0.4) + drift));
        guide.style.transform = "";
        guide.style.setProperty("--walk", walkWidth * t + "px");
      } else if (!active && y < innerHeight * 0.32) {
        // Start on the pavement beside the shop, then follow the tour.
        const street = origin.getBoundingClientRect();
        const offset = still ? 0 : drift * 96;
        guide.dataset.side = "shop";
        guide.style.transform = `translate3d(${street.left + offset}px,${street.bottom - guide.offsetHeight}px,0)`;
      } else {
        const size = guide.offsetWidth;
        const x = right ? w - size - 10 : 10;
        const lift = still ? 0 : (travel - 0.5) * h * 0.36 + drift * h * 0.38;
        const py = Math.max(12, Math.min(h - size - 115, h * 0.47 + lift));
        guide.style.transform = `translate3d(${x}px,${py}px,0)`;
        guide.dataset.side = right ? "right" : "left";
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    function wander() {
      if (
        !paused &&
        !reduce.matches &&
        !document.hidden &&
        !guide.matches(":focus-visible") &&
        (compact.matches || !guide.matches(":hover"))
      ) {
        drift = Math.random() * 0.66 - 0.33;
        schedule();
      }
      timer = window.setTimeout(wander, 2400 + Math.random() * 2900);
    }
    function layout() {
      measure();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    observer.observe(guide);
    Array.from(area.children).forEach((node) => observer.observe(node));

    layout();
    wander();
    area.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", layout);
    reduce.addEventListener("change", schedule);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      area.removeEventListener("scroll", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", layout);
      reduce.removeEventListener("change", schedule);
    };
  }, [paused]);
  return (
    <button
      ref={ref}
      className={s.traveller}
      type="button"
      onClick={() => setExtra((v) => !v)}
      title="Another laundry tip"
    >
      <span>
        <i aria-hidden="true" />
        <b key={section + "-" + extra}>{lines[section][extra ? 2 : 1]}</b>
      </span>
    </button>
  );
}

export function Handover() {
  return (
    <section className={s.handover} id="handover">
      <div className={s.street} aria-hidden="true">
        <div className={s.storefront} />
        <div className={s.person} />
        <div className={s.bag}>
          <div>
            <i>Shotlin</i>
            <i />
            <i />
          </div>
        </div>
      </div>
      <div>
        <h2>
          “Is my order <em>ready?”</em>
        </h2>
        <p>
          A customer walks in with a receipt. Match the tag, find rack B4 and
          confirm the balance before you hand over the bag. The next person on
          shift can see it’s been collected.
        </p>
        <a href="/laundry/counter-checklist">
          Get the printable counter checklist ↗
        </a>
      </div>
    </section>
  );
}
