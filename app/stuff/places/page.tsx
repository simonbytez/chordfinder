import type { Metadata } from "next";
import { PlacesPage } from "@stuff/components/PlacesPage";

export const metadata: Metadata = { title: "Places" };

export default function Page() {
  return <PlacesPage />;
}
