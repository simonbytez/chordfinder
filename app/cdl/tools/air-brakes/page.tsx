import type { Metadata } from "next";
import Link from "next/link";
import { AirBrakeSim } from "@cdl/components/AirBrakeSim";
import { Page, PageHeader } from "@cdl/components/ui";

export const metadata: Metadata = { title: "Air brake check simulator" };

export default function AirBrakeSimPage() {
  return (
    <Page>
      <PageHeader kicker="Toolbox" title="Air brake check simulator" back={{ href: "/cdl/tools", label: "Toolbox" }}>
        The in-cab air brake check is the part of the pre-trip people most often blow. Run it here until you can do it without thinking: build air, leak tests, low air
        warning, spring brakes, buildup rate, governor, and the brake tests. Then try <strong className="text-ink">Inspector mode</strong> to find a hidden fault.{" "}
        <Link href="/cdl/learn/air-brakes/inspecting-air-brakes" className="font-bold text-sign hover:underline">
          Read the lesson
        </Link>
      </PageHeader>
      <AirBrakeSim />
    </Page>
  );
}
