import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Instrument_Sans } from "next/font/google";
import "@lips/lips.css";

// Both are drawn into the video too, so the captions there match (see fonts() in Results.tsx)
const bagel = Bagel_Fat_One({ variable: "--font-bagel", weight: "400", subsets: ["latin"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Read My Lips",
  description: "Drop in a silent home movie and AI reads everyone’s lips. Or have it get every word wrong on purpose.",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#ffe3dc", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function LipsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bagel.variable} ${instrument.variable}`}>
      <body>{children}</body>
    </html>
  );
}
