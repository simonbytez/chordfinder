import { Dashboard } from "@cdl/components/Dashboard";
import { examSummaries, moduleSummaries } from "@cdl/content/summary";

export default function RigReadyHome() {
  return <Dashboard modules={moduleSummaries()} exams={examSummaries()} />;
}
