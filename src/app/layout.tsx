import type { Metadata, Viewport } from "next";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/kaushan-script/400.css";
import "./globals.css";
import { EVENT } from "@/lib/event";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${EVENT.name} — Register`,
  description: `${EVENT.dateLabel}, ${EVENT.timeLabel} at ${EVENT.venue}. ${EVENT.tagline}. Register and get your ticket.`,
  openGraph: {
    title: EVENT.name,
    description: `${EVENT.dateLabel} • 2 PM • ${EVENT.venue}. Register now.`,
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: { card: "summary_large_image", images: ["/og.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#0b1736",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
