"use client";

import Image from "next/image";
import Footer from "./Footer";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Menu,
  X,
  Play,
  Plus,
  Minus,
  MousePointer2,
  Pause,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Ribbons, TagStory, PickupStory, CloseStory, Sticker } from "./Stories";
import { wave, track, useSoapTrail } from "./Effects";
import { Traveller, Handover } from "./Motion";
import Preview from "./Preview";
import { Journey, Mobile } from "./Journey";
import { company } from "@/lib/data/site";
import s from "./software.module.css";

const links = [
  ["Dashboard", "demo"],
  ["Garment tags", "tracking"],
  ["POS billing", "pos"],
  ["Partner app", "mobile"],
  ["Pricing", "plans"],
  ["FAQs", "faq"],
];
const questions = [
  [
    "Can I bill laundry by the kg and dry cleaning by the piece?",
    "Yes. Set a per-kilogram rate for wash and fold, then use a per-piece rate for garments such as shirts and blazers. Try adding half a kilo to the sample bill above.",
  ],
  [
    "How can I track laundry pickups and deliveries?",
    "Use the dispatch queue to see which orders need a rider. Assign pickups and deliveries separately, then check the order status when a customer calls.",
  ],
  [
    "How much does Shotlin Laundry POS cost per month?",
    "Shotlin Laundry POS billing software costs ₹499 per month. Contact the team on WhatsApp to confirm applicable taxes, hardware requirements and setup for your shop.",
  ],
  [
    "What is Shotlin Laundry POS software?",
    "Shotlin Laundry POS is point-of-sale and order management software for laundry shops and dry cleaners in India. The ₹499 monthly plan includes counter billing, garment tags, pickup and delivery tracking, sales reports and the Partner app.",
  ],
  [
    "Can I try the POS before contacting you?",
    "Choose POS billing in the dashboard above. Change the garment quantities, create a sample order and move it through cleaning and handover. The demo uses example rates and saves no customer data.",
  ],
  [
    "How do I find a customer’s garments?",
    "Check the order number on the garment tag against the customer’s order. The production queue shows the cleaning stage and the rack location once your team records it.",
  ],
  [
    "What can I review at closing time?",
    "Check collections against recorded payments, review outstanding balances and expenses, and use the cash closing screen to reconcile the till.",
  ],
  [
    "Can I use Shotlin Laundry POS for dry cleaning?",
    "Yes. Set up dry cleaning, ironing and laundry services in your catalogue, with separate rates for each garment.",
  ],
  [
    "Can I take orders without the marketplace?",
    "Yes. You can book walk-ins directly at the counter. Online orders from the LNDRY marketplace require separate partner onboarding and depend on local coverage.",
  ],
  [
    "What can I do from my phone?",
    "Use the LNDRY Partner app to book orders, respond to new requests and review sales. At the counter, use the desktop POS for billing, garment tags and dispatch.",
  ],
  [
    "How do I start the ₹499 monthly plan?",
    "Choose Get started to contact Shotlin on WhatsApp. Share your shop name and city so the team can confirm setup, applicable taxes and activation. Opening the chat does not charge you.",
  ],
];
const contact =
  company.whatsappHref +
  "?text=" +
  encodeURIComponent(
    "Hi Shotlin, I’d like to get started with the ₹499/month laundry software. Can you help me set up my shop?",
  );
const garments = [
  ["Shirt", 60, "shirt-v3"],
  ["Jeans", 90, "jeans-v1"],
  ["Blazer", 250, "blazer-v1"],
  ["Wash & fold", 80, "basket"],
] as const;
const steps = [
  "Create order",
  "Start cleaning",
  "Mark ready",
  "Record payment & hand over",
];
const states = ["New order", "Booked", "Cleaning", "Ready", "Delivered"];

function Counter() {
  const [qty, change] = useState([2, 0, 1, 0]);
  const [step, advance] = useState(0);
  const [payment, pay] = useState("UPI");
  const total = garments.reduce((sum, [, price], i) => sum + qty[i] * price, 0);
  const items = qty.slice(0, 3).reduce((a, b) => a + b);
  const units = [
    items ? items + " " + (items === 1 ? "pc" : "pcs") : "",
    qty[3] ? qty[3] + " kg" : "",
  ]
    .filter(Boolean)
    .join(" + ");
  return (
    <section id="pos" className={s.pos}>
      <div className={s.posCopy}>
        <h2>
          From order to <em>paid bill.</em>
        </h2>
        <p>
          Bill wash and fold by the kilo and dry cleaning by the piece. Add half
          a kilo below, check the amount due, then take the order through
          cleaning and payment.
        </p>
        <p className={s.hint}>Try a sample sale ↓</p>
      </div>
      <div className={s.checkout}>
        <div className={s.catalog}>
          <div className={s.row}>
            <b>POS billing</b>
            <small>Sample rates</small>
          </div>
          {garments.map(([name, price, file], i) => (
            <div className={s.item} key={name}>
              <Image
                unoptimized
                width={68}
                height={68}
                alt=""
                src={
                  i === 3
                    ? "/laundry/software/basket.webp"
                    : "/laundry/software/lndry-folded-" + file + ".webp"
                }
              />
              <div>
                <strong>{name}</strong>
                <small>
                  {i === 3
                    ? "₹80 per kg"
                    : (i === 2 ? "Dry clean" : "Wash & iron") + " · ₹" + price}
                </small>
              </div>
              <div className={s.qty}>
                {[-1, 1].map((n) => (
                  <button
                    key={n}
                    disabled={step > 0 || (n < 0 ? !qty[i] : qty[i] >= 99)}
                    aria-label={(n < 0 ? "Remove " : "Add ") + name}
                    onClick={() =>
                      change(
                        qty.map((v, j) =>
                          j === i ? v + n * (i === 3 ? 0.5 : 1) : v,
                        ),
                      )
                    }
                  >
                    {n < 0 ? <Minus size={16} /> : <Plus size={16} />}
                  </button>
                ))}
                <b>
                  {qty[i]}
                  {i === 3 ? " kg" : ""}
                </b>
              </div>
            </div>
          ))}
          <p className={s.tip}>
            Practice order only. No customer data is saved or payment taken.
          </p>
        </div>
        <div className={s.bill}>
          <div className={s.row}>
            <b>Order #1049</b>
            <span aria-live="polite">{states[step]}</span>
          </div>
          <div className={s.lines}>
            {garments.map(
              ([name, price], i) =>
                qty[i] > 0 && (
                  <div key={name}>
                    {qty[i]}
                    {i === 3 ? " kg" : " ×"} {name}
                    <b>₹{qty[i] * price}</b>
                  </div>
                ),
            )}
            {!total && "Add a garment to start."}
          </div>
          <div className={s.amount} aria-live="polite">
            <span>
              {step === 4
                ? "Paid by " + payment
                : (units ? units + " · " : "") + "Total due"}
            </span>
            <strong>₹{total.toLocaleString("en-IN")}</strong>
          </div>
          {step === 3 && (
            <div className={s.method}>
              {["UPI", "Cash", "Card"].map((x) => (
                <button
                  key={x}
                  onClick={() => pay(x)}
                  aria-pressed={payment === x}
                >
                  {x}
                </button>
              ))}
            </div>
          )}
          <button
            data-wave=""
            className={s.primary}
            disabled={!total}
            onClick={() => {
              if (step === 4) {
                change([0, 0, 0, 0]);
                pay("UPI");
              }
              if (step === 0 || step === 3)
                track(step === 0 ? "demo_order" : "demo_complete", "pos");
              advance((step + 1) % 5);
            }}
          >
            {steps[step] ?? "New sale"} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}

export default function Software() {
  const [open, toggle] = useState(false);
  const [paused, pause] = useState(false);
  useSoapTrail(paused);
  return (
    <div
      className={s.page}
      data-paused={paused}
      onPointerOver={wave}
      onPointerDown={wave}
      onClickCapture={(e) => {
        const link = (e.target as Element).closest("a");
        if (link?.href.startsWith(company.whatsappHref))
          track("whatsapp_click", link.dataset.source ?? "page");
        if (link?.hash === "#demo" && link.hasAttribute("data-wave"))
          track("demo_click", "hero");
      }}
    >
      <Traveller paused={paused} />
      <div className={s.reading} data-reading="">
        <header
          id="top"
          className={s.bar}
          onKeyDown={(e) => {
            if (e.key === "Escape") toggle(false);
          }}
        >
          <a href="https://shotlin.in/">
            <Image
              unoptimized
              priority
              className={s.logo}
              src="/laundry/brand/logos/shotlin-laundry-pos-horizontal.svg"
              width={144}
              height={43}
              alt="Shotlin Laundry POS home"
            />
          </a>
          <nav id="software-nav" data-open={open}>
            {links.map(([name, id]) => (
              <a key={id} href={"#" + id} onClick={() => toggle(false)}>
                {name}
              </a>
            ))}
          </nav>
          <a
            href={contact}
            data-source="header"
            data-wave=""
            className={s.primary}
          >
            Get started <ArrowUpRight size={18} />
          </a>
          <button
            className={s.menu}
            aria-controls="software-nav"
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </header>
        <div className={s.hero}>
          <div className={s.copy}>
            <h1>
              Run your laundry shop
              <br />
              <em>in one place.</em>
            </h1>
            <p>
              Laundry billing software for Indian shops. Print garment tags,
              track pickups and see who still owes you money.
            </p>
            <div className={s.actions}>
              <a
                href={contact}
                data-source="hero"
                data-wave=""
                className={s.primary}
              >
                Get started for ₹499/mo <ArrowRight size={19} />
              </a>
              <a href="#demo" data-wave="" className={s.secondary}>
                <MousePointer2 size={18} /> Try the demo
              </a>
            </div>
          </div>
          <div className={s.scene} aria-hidden="true">
            <div className={s.shop} />
            <div className={s.line} />
            <div className={s.sprite} data-origin="" />
          </div>
          <button
            className={s.pause}
            onClick={() => pause(!paused)}
            aria-label={paused ? "Play motion" : "Pause motion"}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
        <Preview />
        <Ribbons />
        <TagStory />
        <Counter />
        <Mobile />
        <PickupStory />
        <Journey />
        <Handover />
        <CloseStory />
        <section id="plans" className={s.price}>
          <span className={s.pixels} aria-hidden="true" />
          <div>
            <div className={s.priceSticker}>
              <Sticker art="basket" />
            </div>
            <h2>One monthly plan.</h2>
            <p>
              <strong>₹499</strong> / month
            </p>
            <a
              data-wave=""
              className={s.primary}
              href={contact}
              data-source="pricing"
            >
              Get started on WhatsApp <ArrowUpRight size={19} />
            </a>
            <small className={s.planNote}>
              Chat with Shotlin about your shop. No payment is taken here.
            </small>
            <a className={s.compareLink} href="#compare">
              Compare monthly prices ↓
            </a>
          </div>
          <ul>
            {[
              "Counter billing and garment tags",
              "Customer records and order history",
              "Pickup and delivery management",
              "Sales and collection reports",
              "LNDRY Partner mobile app",
            ].map((x) => (
              <li key={x}>
                <Check />
                {x}
              </li>
            ))}
          </ul>
        </section>
        <section id="compare" className={s.block}>
          <h2>Shotlin Laundry POS vs LaundryBook</h2>
          <table>
            <thead>
              <tr>
                <th>Software</th>
                <th>Plan</th>
                <th>Per month</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Shotlin Laundry POS</th>
                <td>Monthly</td>
                <td>₹499</td>
              </tr>
              <tr>
                <th>
                  <a href="https://laundrybook.in/pricing">
                    LaundryBook <ArrowUpRight />
                  </a>
                </th>
                <td>Monthly</td>
                <td>₹999</td>
              </tr>
            </tbody>
          </table>
          <p className={s.note}>
            The listed monthly plans differ by ₹500. Prices checked 16 December
            2026. Features, usage limits and taxes vary by provider. Follow the
            LaundryBook link to check its current terms.
          </p>
        </section>
        <section id="faq" className={s.block}>
          <h2>Common questions</h2>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
          <a
            data-wave=""
            className={s.primary}
            data-source="faq"
            href={contact}
          >
            Talk to Shotlin <ArrowUpRight size={18} />
          </a>
        </section>
        <Footer
          paused={paused}
          onPause={() => pause(!paused)}
        />
      </div>
      <a
        className={s.whatsapp}
        href={contact}
        data-source="floating"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Shotlin on WhatsApp"
      >
        <FaWhatsapp aria-hidden="true" />
        <span>Chat on WhatsApp</span>
      </a>
    </div>
  );
}
