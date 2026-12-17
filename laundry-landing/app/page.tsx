import type { Metadata } from "next";
import Software from "./Software";

const title =
  "Laundry Billing Software & Dry Cleaning POS India | ₹499 | Shotlin Laundry POS";
const description =
  "Try Shotlin Laundry POS billing software for Indian shops. Bill by kg or piece, track garment tags and pickups, and reconcile cash and UPI. ₹499 per month.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/laundry" },
  openGraph: {
    title,
    description,
    url: "/laundry",
    images: ["/laundry/software/pos.webp"],
  },
  twitter: {
    card: "summary",
    title,
    description,
    images: ["/laundry/software/pos.webp"],
  },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Shotlin Laundry POS",
            url: "https://shotlin.in/laundry",
            description,
            screenshot: "https://shotlin.in/laundry/software/pos.webp",
            applicationCategory: "BusinessApplication",
            publisher: {
              "@type": "Organization",
              name: "Shotlin",
              url: "https://shotlin.in",
            },
            offers: { "@type": "Offer", price: 499, priceCurrency: "INR" },
          }),
        }}
      />
      <Software />
    </>
  );
}
