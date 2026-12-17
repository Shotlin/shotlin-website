import Image from "next/image";
import {
  ArrowUpRight,
  ArrowUp,
  BadgeCheck,
  Pause,
  Play,
} from "lucide-react";
import { company } from "@/lib/data/site";
import f from "./footer.module.css";

const live = company.parentUrl;
const groups = [
  [
    "Explore Shotlin",
    ["Services", "/services"],
    ["Launch kits", "/launch-kits"],
    ["Custom builds", "/custom"],
    ["About Shotlin", "/about"],
    ["Blog", "/blog"],
    ["Contact us", "/contact"],
  ],
  [
    "Policies",
    ["Privacy", "/privacy"],
    ["Terms & conditions", "/terms"],
    ["Refunds & cancellations", "/refund"],
  ],
] as const;

export default function Footer({
  paused,
  onPause,
}: {
  paused: boolean;
  onPause: () => void;
}) {
  const chat =
    company.whatsappHref +
    "?text=" +
    encodeURIComponent(
      "Hi Shotlin, can you show me how the ₹499/month software would work for my shop?",
    );
  return (
    <footer id="support" className={f.end}>
      <div className={f.inner}>
        <div className={f.cta}>
          <div>
            <h2>
              Want a <em>personal demo?</em>
            </h2>
            <p>Tell us how you bill at your shop. We’ll walk you through it.</p>
          </div>
          <a
            data-source="footer"
            href={chat}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ask on WhatsApp <ArrowUpRight size={20} />
          </a>
        </div>
        <div className={f.grid}>
          <div className={f.brand}>
            <a href={live}>
              <Image
                unoptimized
                src="/laundry/brand/logos/shotlin-laundry-pos-white.svg"
                alt="Shotlin Laundry POS home"
                width={146}
                height={47}
              />
            </a>
            <a href={"mailto:" + company.supportEmail}>
              {company.supportEmail}
            </a>
            <a href={company.supportPhoneHref}>{company.phonePlaceholder}</a>
            <p>{company.businessHours} IST</p>
            <a href={company.instagramHref} target="_blank" rel="noreferrer">
              Instagram <ArrowUpRight size={15} />
            </a>
          </div>
          <nav aria-label="Software">
            <strong>Software</strong>
            <a href="#demo">Try the demo</a>
            <a href="#pos">POS billing</a>
            <a href="#mobile">Partner app</a>
            <a href="#plans">₹499 monthly plan</a>
            <a href="/laundry/counter-checklist">Counter checklist</a>
          </nav>
          {groups.map(([title, ...items]) => (
            <nav key={title} aria-label={title}>
              <strong>{title}</strong>
              {items.map(([name, path]) => (
                <a key={path} href={live + path}>
                  {name}
                </a>
              ))}
            </nav>
          ))}
        </div>
        <div className={f.legal}>
          <div>
            <strong>Shotlin Laundry POS</strong>
            <p>A product of Shotlin · {company.registeredOffice}</p>
            <p>
              Built and run by the founders. Your data stays in your shop’s
              account.
            </p>
          </div>
          <a href={live} target="_blank" rel="noreferrer">
            <BadgeCheck size={26} />
            <span>
              Made by Shotlin
              <small>shotlin.in · Apps, SaaS and AI agents</small>
            </span>
            <ArrowUpRight size={17} />
          </a>
        </div>
        <div className={f.base}>
          <p>© 2026 Shotlin</p>
          <button onClick={onPause}>
            {paused ? <Play size={15} /> : <Pause size={15} />}
            {paused ? "Resume animations" : "Pause animations"}
          </button>
          <a href="#top">
            Back to top <ArrowUp size={15} />
          </a>
        </div>
      </div>
    </footer>
  );
}
