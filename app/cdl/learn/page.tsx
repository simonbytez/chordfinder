import type { Metadata } from "next";
import { RouteMap } from "@cdl/components/RouteMap";
import { Page, PageHeader } from "@cdl/components/ui";
import { moduleSummaries, trackSummaries } from "@cdl/content/summary";

export const metadata: Metadata = { title: "Lessons" };

export default function LearnPage() {
  return (
    <Page>
      <PageHeader kicker="The route" title="Lessons">
        Work down the road in order: each exit is one section of the CDL manual, with short lessons, quick checks along the way, and a quiz at the end.
      </PageHeader>
      <RouteMap tracks={trackSummaries()} modules={moduleSummaries()} />
    </Page>
  );
}
