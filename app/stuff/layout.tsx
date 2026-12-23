import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Figtree } from "next/font/google";
import { Suspense } from "react";
import { Shell } from "@stuff/components/Shell";
import "@stuff/stuff.tailwind.css";

const familjen = Familjen_Grotesk({ variable: "--font-familjen", subsets: ["latin"] });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Magpie · What you own and what it’s worth", template: "%s · Magpie" },
  description: "Keep track of your stuff. Snap a photo or type a list, and AI works out what each thing is and what it’s worth.",
  applicationName: "Magpie",
  manifest: "/stuff/manifest.json",
  icons: { apple: "/stuff/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Magpie", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ebf1ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1015" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function MagpieLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${familjen.variable} ${figtree.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        {/* Everything here reads the address for its filters and the open item */}
        <Suspense>
          <Shell>{children}</Shell>
        </Suspense>
      </body>
    </html>
  );
}
