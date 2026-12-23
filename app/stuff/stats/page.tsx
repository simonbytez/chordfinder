import type { Metadata } from "next";
import { StatsPage } from "@stuff/components/StatsPage";

export const metadata: Metadata = { title: "Stats" };

export default function Page() {
  return <StatsPage />;
}
