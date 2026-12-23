import type { Metadata } from "next";
import { LabelsPage } from "@stuff/components/LabelsPage";

export const metadata: Metadata = { title: "Box labels" };

export default function Page() {
  return <LabelsPage />;
}
