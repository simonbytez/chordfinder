import type { Metadata } from "next";
import { ExamList } from "@cdl/components/ExamList";
import { Page, PageHeader } from "@cdl/components/ui";
import { examSummaries } from "@cdl/content/summary";

export const metadata: Metadata = { title: "Practice tests" };

export default function TestsPage() {
  return (
    <Page>
      <PageHeader kicker="Practice tests" title="Take the test before the test">
        Each practice test matches the real one in length, draws from every section it covers, and needs 80% to pass. Aim to pass each one three times in a row
        before test day.
      </PageHeader>
      <ExamList exams={examSummaries()} />
    </Page>
  );
}
