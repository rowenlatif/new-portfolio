import type { Metadata } from "next";
import { Anybody } from "next/font/google";
import "./avenue.css";

// Display face for the entrance and the project titles: a variable font with a
// 50–150% width axis, so type can condense and extend with its container.
const anybody = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-avenue",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Selected Works for The Avenue · Rowen Latif",
  description: "A curated selection of graphic design and branding work, put together for The Avenue Magazine.",
  // Application-specific page: reachable by its URL only, kept out of search
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AvenueLayout({ children }: LayoutProps<"/the-avenue">) {
  return <div className={anybody.variable}>{children}</div>;
}
