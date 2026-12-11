import type { Metadata } from "next";
import Link from "next/link";
import { Printer } from "lucide-react";
import { PreTrip } from "@cdl/components/PreTrip";
import { Page, PageHeader } from "@cdl/components/ui";

export const metadata: Metadata = { title: "Pre-trip trainer" };

export default function PreTripPage() {
  return (
    <Page>
      <PageHeader kicker="Skills test part 1" title="Pre-trip inspection trainer">
        Walk the truck the way you will on test day. Tap a number to see what to check there and what to say about it. When it&apos;s sinking in, switch to{" "}
        <strong className="text-ink">Quiz me</strong> and say each callout before you peek.{" "}
        <Link href="/cdl/docs/pre-trip" className="inline-flex items-center gap-1 font-bold text-sign hover:underline">
          <Printer className="h-4 w-4" /> Printable checklist
        </Link>
      </PageHeader>
      <PreTrip />
      <p className="mt-8 text-sm text-muted">
        Every state words its checklist a little differently and some want more detail. Get your state&apos;s skills test checklist from your CDL school or DMV and use
        its order on test day.
      </p>
    </Page>
  );
}
