import type { Metadata } from "next";
import { ReportPage } from "@stuff/components/ReportPage";

export const metadata: Metadata = { title: "Insurance report" };

export default function Page() {
  return <ReportPage />;
}
