import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://shotlin.in"),
  applicationName: "Shotlin Laundry POS",
  authors: [{ name: "Shotlin", url: "https://shotlin.in" }],
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#3048ff" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body className="antialiased">
        <main>{children}</main>
      </body>
    </html>
  );
}
