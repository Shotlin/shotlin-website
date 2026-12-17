import Image from "next/image";
import { useState } from "react";
import {
  ScanLine,
  Check,
  ArrowRight,
  RotateCcw,
  MapPin,
  Store,
} from "lucide-react";
import styles from "./stories.module.css";

type Art = "tag" | "basket" | "scooter" | "receipt";
export function Sticker({ art }: { art: Art }) {
  return (
    <Image
      className={styles.sticker}
      unoptimized
      alt=""
      src={"/laundry/software/" + art + ".webp"}
      width={352}
      height={352}
    />
  );
}

const services = [
  ["tag", "Dry cleaning"],
  ["basket", "Wash & fold"],
  ["scooter", "Home pickup"],
  ["receipt", "Counter billing"],
] as const;
export function Ribbons() {
  return (
    <div data-ribbons="" className={styles.ribbons} aria-hidden="true">
      {[false, true].map((dark) => (
        <div key={String(dark)} className={styles.band}>
          <div className={styles.track}>
            {[0, 1, 2, 3].map((n) => (
              <div key={n}>
                {dark
                  ? [
                      "Garment tags",
                      "UPI & cash",
                      "Rack tracking",
                      "Daily reports",
                    ].map((name) => (
                      <span key={name}>
                        <i>✦</i>
                        {name}
                      </span>
                    ))
                  : services.map(([art, name]) => (
                      <span key={name}>
                        <Sticker art={art} />
                        {name}
                      </span>
                    ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const tags = [
  ["1043", "Meera", "B4"],
  ["1047", "Kabir", "A2"],
  ["1051", "Anu", "C1"],
];
export function TagStory() {
  const [active, select] = useState<number | null>(null);
  return (
    <section data-demo="" className={styles.story} id="tracking">
      <div>
        <h2>
          Three white shirts.
          <br />
          <em>Which one is hers?</em>
        </h2>
        <p>
          Meera has come for order #1043. Her shirt looks just like the other
          two on the rail.
        </p>
        <p>
          Shotlin Laundry POS prints a numbered tag for each garment. Match it
          to the customer’s order, then check the rack location before handing
          it over.
        </p>
        <a href="#pos">
          Try laundry billing <ArrowRight />
        </a>
      </div>
      <div className={styles.rail}>
        <div className={styles.prompt}>Tap a tag to find Meera’s shirt</div>
        <div className={styles.hangers}>
          {tags.map(([id], i) => (
            <button
              key={id}
              type="button"
              aria-label={"Check tag " + id}
              aria-pressed={active === i}
              onClick={() => select(i)}
            >
              <Sticker art="tag" />
              <span>
                <ScanLine size={16} />#{id}
              </span>
            </button>
          ))}
        </div>
        <div className={styles.result} aria-live="polite">
          {active === null ? (
            <span>Looking for #1043 · Meera</span>
          ) : (
            <div key={active}>
              <strong>
                {active === 0 ? (
                  <>
                    <Check size={18} /> Match
                  </>
                ) : (
                  "Check another tag"
                )}
              </strong>
              <span>
                {tags[active][1]} · Rack {tags[active][2]}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const runs = [
  ["Pickup", "Collect Meera’s laundry", "At the shop"],
  ["Assigned", "Ravi is on the way", "On the way"],
  ["Collected", "Bag #1056 collected", "Returning"],
  ["At shop", "Ready for intake", "At the shop"],
];
export function PickupStory() {
  const [step, set] = useState(0);
  return (
    <section id="pickup" data-demo="" className={styles.story}>
      <div>
        <h2>
          Who’s picking up <em>the laundry?</em>
        </h2>
        <p>
          A customer calls twice and two riders head to the same address. Give
          each pickup a named rider so the next shift knows who’s going.
        </p>
        <p>
          Use the dispatch queue to separate pickups from deliveries. Check the
          assigned rider and the order status before calling the customer back.
        </p>
      </div>
      <div className={styles.dispatch} data-step={step}>
        <div className={styles.route} aria-hidden="true">
          <Store />
          <div>
            <Sticker art="scooter" />
          </div>
          <MapPin />
        </div>
        <div className={styles.run}>
          <small>Sample pickup #1056 · Baner</small>
          <div aria-live="polite" key={step}>
            <h3>{runs[step][1]}</h3>
            <p>{step ? "Ravi · " + runs[step][2] : "Unassigned · 4–5 pm"}</p>
          </div>
          <button data-wave="" onClick={() => set((step + 1) % 4)}>
            {
              [
                "Assign to Ravi",
                "Mark collected",
                "Return to shop",
                "Replay pickup",
              ][step]
            }
            {step === 3 ? <RotateCcw /> : <ArrowRight />}
          </button>
        </div>
      </div>
    </section>
  );
}

export function CloseStory() {
  const [cash, set] = useState("2100");
  const difference = Number(cash) - 2200;
  return (
    <section id="closing" data-demo="" className={styles.story}>
      <div>
        <h2>
          Does the cash <em>add up?</em>
        </h2>
        <p>
          The day’s sales include UPI payments. The cash drawer doesn’t. Compare
          the notes you count with the cash Shotlin Laundry POS expects after
          expenses and refunds.
        </p>
        <p>
          Try this example. The drawer looks ₹100 short. Change the counted cash
          to ₹2,200 and see what happens.
        </p>
      </div>
      <div className={styles.till}>
        <Sticker art="receipt" />
        <h3>Cash closing</h3>
        <small>Sample shift · Main counter</small>
        <dl>
          {[
            ["Opening cash", "₹500"],
            ["Cash collected", "+ ₹1,950"],
            ["Expenses and refunds", "− ₹250"],
            ["Expected in drawer", "₹2,200"],
          ].map(([key, val]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{val}</dd>
            </div>
          ))}
        </dl>
        <label>
          Cash counted (₹)
          <input
            inputMode="numeric"
            value={cash}
            onChange={(e) => {
              if (/^\d{0,7}$/.test(e.target.value)) set(e.target.value);
            }}
          />
        </label>
        <div
          className={styles.balance}
          role="status"
          data-balanced={cash !== "" && difference === 0}
        >
          {!cash
            ? "Enter the cash you counted"
            : difference === 0
              ? "Cash matches the register"
              : "₹" +
                Math.abs(difference).toLocaleString("en-IN") +
                (difference < 0 ? " short" : " extra")}
        </div>
      </div>
    </section>
  );
}
