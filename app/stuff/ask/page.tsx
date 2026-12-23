import type { Metadata } from "next";
import { AskPage } from "@stuff/components/AskPage";

export const metadata: Metadata = { title: "Ask" };

export default function Page() {
  return <AskPage />;
}
