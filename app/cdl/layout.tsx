import type { Metadata, Viewport } from "next";
import { Overpass, Overpass_Mono } from "next/font/google";
import { Shell } from "@cdl/components/Shell";
import "@cdl/cdl.tailwind.css";

// Overpass is modeled on Highway Gothic, the lettering on US road signs.
const overpass = Overpass({ variable: "--font-overpass", subsets: ["latin"] });
const overpassMono = Overpass_Mono({ variable: "--font-overpass-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Rig Ready · CDL Study Guide", template: "%s · Rig Ready" },
  description:
    "Lessons, quizzes, full practice tests, flashcards, a pre-trip inspection trainer and an air brake simulator for the Class A CDL.",
  applicationName: "Rig Ready",
  appleWebApp: { capable: true, title: "Rig Ready", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0f6b4a" },
    { media: "(prefers-color-scheme: dark)", color: "#111315" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RigReadyLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${overpass.variable} ${overpassMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-paper font-sans text-ink">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
