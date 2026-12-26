import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Check,
  Signal,
  Wifi,
  BatteryFull,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import s from "./software.module.css";

const stages = [
  [
    "Book the order",
    "Choose a customer, select a service and add garments by piece or weight. Check discounts, taxes and the amount due before you print the bill.",
    "Booked",
    "3 items · ₹370 due",
    "Counter",
  ],
  [
    "Tag each garment",
    "Print garment tags with the order number. Staff can match a loose shirt to the right customer and check what service it needs.",
    "Tagged",
    "2 shirts · 1 blazer",
    "Tag desk",
  ],
  [
    "Check what’s ready",
    "Follow each piece through cleaning and quality checks. Record a rack location so the next shift knows where to find the finished order.",
    "Ready",
    "3 of 3 pieces checked",
    "Rack B4",
  ],
  [
    "Close the bill",
    "Check the balance, record the payment and mark the order delivered. Review collections and cash at the end of the shift.",
    "Delivered",
    "₹370 received · ₹0 due",
    "Handover",
  ],
];
export function Journey() {
  const [index, select] = useState(0);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting)
            select(Number(entry.target.getAttribute("data-index")));
      },
      { rootMargin: "-35% 0px -35% 0px" },
    );
    root.current
      ?.querySelectorAll("article")
      .forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, []);
  return (
    <section id="features" className={s.flow} ref={root}>
      <h2>
        From the counter to <em>collection.</em>
      </h2>
      <div className={s.track}>
        <div className={s.ticket}>
          <div>
            <strong>Shotlin</strong>
            <span>#1043</span>
          </div>
          <div key={index} className={s.stamp}>
            <span>{stages[index][4]}</span>
            <b>{stages[index][2]}</b>
            <p>{stages[index][3]}</p>
          </div>
          <div className={s.progress}>
            {stages.map(([name], i) => (
              <span key={name} data-done={i <= index}>
                {i <= index ? <Check size={16} /> : i + 1}
              </span>
            ))}
          </div>
          <svg aria-hidden="true" width="100%" height="36" viewBox="0 0 240 36">
            {Array.from({ length: 48 }, (_, i) => (
              <rect
                key={i}
                x={5 * i}
                width={1 + ((i * i + 2 * i) % 4)}
                height={36}
              />
            ))}
          </svg>
        </div>
        <div>
          {stages.map(([name, desc, status], i) => (
            <article key={name} data-index={i} data-active={index === i}>
              <span>
                0{i + 1} / {status}
              </span>
              <h3>{name}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
const slides = [
  [
    "04_book",
    "Book a walk-in",
    "Choose garments and set a handover date from the Partner app, even when the desktop counter is busy.",
  ],
  [
    "03_orders",
    "Respond to pickups",
    "Check incoming orders, then accept or decline requests based on your shop’s capacity.",
  ],
  [
    "05_analytics",
    "Review sales",
    "Check revenue, order count and average order value. Compare services to see where sales came from.",
  ],
];
export function Mobile() {
  const [slide, select] = useState(0);
  const start = useRef(0);
  return (
    <section id="mobile" className={s.split}>
      <div>
        <h2>
          Check in from <em>your phone.</em>
        </h2>
        <div className={s.phoneTabs}>
          {slides.map(([, title, desc], i) => (
            <div className={s.option} key={title}>
              <button aria-pressed={slide === i} onClick={() => select(i)}>
                {title}
                <ChevronRight size={20} />
              </button>
              {slide === i && <p>{desc}</p>}
            </div>
          ))}
        </div>
        <p className={s.mobileDesc} aria-live="polite">
          {slides[slide][2]}
        </p>
      </div>
      <div className={s.handset}>
        <button
          aria-label="Previous phone screen"
          onClick={() => select((slide + 2) % 3)}
        >
          <ChevronLeft />
        </button>
        <div
          className={s.phone}
          onTouchStart={(e) => (start.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const d = start.current - e.changedTouches[0].clientX;
            if (Math.abs(d) > 40) select((slide + (d > 0 ? 1 : 2)) % 3);
          }}
        >
          <div>
            <b>9:41</b>
            <i />
            <Signal size={13} />
            <Wifi size={13} />
            <BatteryFull size={15} />
          </div>
          <div className={s.screen} aria-live="polite">
            <Image
              unoptimized
              key={slide}
              src={"/laundry/software/" + slides[slide][0] + ".webp"}
              alt={"LNDRY Partner – " + slides[slide][1]}
              width={632}
              height={1352}
            />
          </div>
        </div>
        <button
          aria-label="Next phone screen"
          onClick={() => select((slide + 1) % 3)}
        >
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
