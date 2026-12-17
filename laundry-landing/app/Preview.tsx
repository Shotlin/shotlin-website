import { useRef, useState } from "react";
import Image from "next/image";
import {
  LayoutDashboard,
  ReceiptText,
  Shirt,
  Truck,
  ChartColumn,
  Plus,
  Maximize2,
  X,
  Wallet,
  Clock3,
  Store,
  ChevronDown,
  PackageCheck,
} from "lucide-react";
import s from "./software.module.css";

const modules = [
  [LayoutDashboard, "Dashboard"],
  [ReceiptText, "POS billing"],
  [Shirt, "Orders"],
  [Truck, "Deliveries"],
  [ChartColumn, "Reports"],
] as const;
const orders = [
  ["1042", "Meera S.", "Wash & fold", "8", "₹480", "Ready"],
  ["1041", "Ali K.", "Dry cleaning", "3", "₹750", "Cleaning"],
  ["1040", "Riya P.", "Steam iron", "12", "₹240", "Delivered"],
  ["1039", "Aman D.", "Wash & iron", "5", "₹450", "Ready"],
  ["1038", "Neha R.", "Dry cleaning", "2", "₹500", "Cleaning"],
  ["1037", "Sahil B.", "Wash & fold", "6", "₹360", "Delivered"],
];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const values = [8200, 10600, 9400, 12850, 11400, 16500, 14860];

function Graph() {
  const [index, set] = useState(6);
  return (
    <div className={s.graph}>
      <div>
        <b>Revenue</b>
        <span>
          {days[index]} · ₹{values[index].toLocaleString("en-IN")}
        </span>
      </div>
      <div className={s.bars}>
        {days.map((day, i) => (
          <button
            key={day}
            onFocus={() => set(i)}
            onClick={() => set(i)}
            onPointerEnter={() => set(i)}
            aria-label={day + " ₹" + values[i]}
            aria-pressed={index === i}
          >
            <span style={{ height: values[i] / 205 + "%" }} />
            {day}
          </button>
        ))}
      </div>
    </div>
  );
}

function Orders({ delivery = false, short = false }) {
  const list = delivery ? orders.filter((o) => o[5] !== "Cleaning") : orders;
  return (
    <div className={s.list}>
      <b>
        {delivery ? "Delivery queue" : short ? "Recent orders" : "Order book"}
      </b>
      {list
        .slice(0, short ? 4 : 6)
        .map(([id, name, service, count, amount, status]) => (
          <div key={id}>
            <span>#{id}</span>
            <strong>{name}</strong>
            {!short && (
              <small>
                {service} · {count} pcs
              </small>
            )}
            <span>{amount}</span>
            <em data-ready={status === "Ready"}>{status}</em>
          </div>
        ))}
    </div>
  );
}

export function Screens() {
  const ref = useRef<HTMLDialogElement>(null);
  const [pos, show] = useState(false);
  return (
    <>
      <div className={s.screens}>
        {["Dashboard", "POS billing"].map((name, i) => (
          <button
            key={name}
            onClick={() => {
              show(!!i);
              ref.current?.showModal();
            }}
          >
            <Maximize2 size={16} /> {name} screenshot
          </button>
        ))}
      </div>
      <dialog className={s.dialog} ref={ref} data-lenis-prevent="">
        <div>
          <strong>
            Desktop {pos ? "POS" : "dashboard"} · Sample workspace
          </strong>
          <button
            aria-label="Close preview"
            onClick={() => ref.current?.close()}
          >
            <X />
          </button>
        </div>
        <Image
          unoptimized
          width={1280}
          height={pos ? 720 : 2857}
          alt={
            pos
              ? "Desktop order booking and charges"
              : "Desktop dashboard and daily reports"
          }
          src={pos ? "/laundry/software/pos.webp" : "/laundry/software/dashboard.webp"}
        />
      </dialog>
    </>
  );
}

export default function Preview() {
  function openPage(i: number) {
    if (i === 1) {
      history.pushState(null, "", "#pos");
      document.getElementById("pos")?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    } else set(i);
  }
  const [page, set] = useState(0);
  const [period, switchPeriod] = useState(false);
  const stats = [
    [Wallet, "Revenue", period ? "₹83,810" : "₹14,860"],
    [ReceiptText, "Orders", period ? "198" : "32"],
    [Clock3, "In cleaning", period ? "46" : "12"],
    [PackageCheck, "Delivered", period ? "128" : "16"],
  ] as const;
  return (
    <section
      id="demo"
      className={s.preview}
      aria-label="Interactive software demo"
    >
      <div className={s.window}>
        <aside>
          <Image
            unoptimized
            src="/laundry/brand/logos/shotlin-laundry-pos-horizontal.svg"
            alt="Shotlin Laundry POS"
            width={100}
            height={32}
          />
          {modules.map(([Icon, label], i) => (
            <button
              aria-pressed={i === page}
              key={label}
              onClick={() => openPage(i)}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
          <div>
            <Store size={18} /> Pune store
          </div>
        </aside>
        <div className={s.desk}>
          <div className={s.deskTop}>
            <h3>{modules[page][1]}</h3>
            <span>Sample data</span>
            {!page && (
              <button onClick={() => switchPeriod(!period)}>
                {period ? "This week" : "Today"} <ChevronDown size={15} />
              </button>
            )}
            {page !== 1 && (
              <button onClick={() => openPage(1)}>
                <Plus size={16} /> New order
              </button>
            )}
          </div>
          <div key={page} className={s.panel}>
            {page === 0 && (
              <>
                <div className={s.metrics}>
                  {stats.map(([Icon, title, val]) => (
                    <div key={title}>
                      <span>
                        <Icon size={18} />
                        {title}
                      </span>
                      <strong>{val}</strong>
                    </div>
                  ))}
                </div>
                <div className={s.grid}>
                  <Graph />
                  <Orders short />
                </div>
              </>
            )}

            {page === 2 && <Orders />}
            {page === 3 && <Orders delivery />}
            {page === 4 && (
              <>
                <Graph />
                <div className={s.totals}>
                  Weekly revenue <strong>₹83,810</strong>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <Screens />
      <p className={s.reason}>
        The dashboard puts today’s sales next to open orders. Check what’s still
        being cleaned before promising a pickup time, or switch to Reports to
        see which days bring in the most revenue.
      </p>
    </section>
  );
}
