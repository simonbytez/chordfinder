import type { Metadata } from "next";
import { StoppingTool } from "@cdl/components/StoppingTool";
import { Page, PageHeader } from "@cdl/components/ui";

export const metadata: Metadata = { title: "Stopping distance" };

export default function StoppingPage() {
  return (
    <Page narrow>
      <PageHeader kicker="Toolbox" title="How far to stop?" back={{ href: "/cdl/tools", label: "Toolbox" }}>
        Slide the speed and watch the stopping distance stretch. The test loves these numbers, and so does physics.
      </PageHeader>
      <StoppingTool />
    </Page>
  );
}
