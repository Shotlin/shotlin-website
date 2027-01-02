import Link from "next/link";
import type { Metadata } from "next";
import Print from "./Print";
const title = "Printable laundry counter checklist | Shotlin Laundry POS";
const description =
  "A free shift checklist for laundry and dry cleaning counters. Check garment intake, tags, rack locations, payment and handover.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/counter-checklist" },
  openGraph: { title, description, url: "/counter-checklist" },
};
const groups = [
  [
    "At drop-off",
    "Confirm the customer’s name, contact number and promised date.",
    "Count garments together. Note stains, damage and special instructions.",
    "Agree on the service and price per piece or kilogram. Give the customer a receipt.",
  ],
  [
    "Before cleaning",
    "Match each garment tag to its order number.",
    "Separate items by service and flag anything that needs the customer’s approval.",
  ],
  [
    "On the rack",
    "Check the finished pieces against the intake count.",
    "Record the rack location and mark the order ready.",
  ],
  [
    "At collection",
    "Match the receipt to the bag and confirm the count with the customer.",
    "Collect the balance, record the payment method and mark the order delivered.",
  ],
  [
    "At shift change",
    "Reconcile cash, UPI and card totals against the day’s payments.",
    "Leave a list of overdue orders, unpaid balances and outstanding pickups.",
  ],
];
export default function Checklist() {
  return (
    <article className="mx-auto max-w-3xl bg-white p-6 md:p-12 print:p-0">
      <Link
        href="/laundry#handover"
        className="text-violet-deep font-bold print:hidden"
      >
        ← Shotlin Laundry POS software
      </Link>
      <h1 className="font-display text-3xl font-bold my-6">
        Laundry counter checklist
      </h1>
      <p>Shop _______________ &nbsp; Date __________ &nbsp; Shift __________</p>
      {groups.map(([heading, ...steps]) => (
        <section className="mt-6 print:mt-3 break-inside-avoid" key={heading}>
          <h2 className="font-bold text-lg">{heading}</h2>
          {steps.map((step) => (
            <label
              key={step}
              className="flex gap-3 items-start my-2 print:my-1"
            >
              <input className="mt-1 size-4 shrink-0" type="checkbox" />
              {step}
            </label>
          ))}
        </section>
      ))}
      <Print />
      <p className="mt-5 text-sm">Shotlin Laundry POS · shotlin@shotlin.in</p>
    </article>
  );
}
