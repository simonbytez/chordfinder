import type { Metadata } from "next";
import { Review } from "@cdl/components/Review";
import { QUESTION_INDEX } from "@cdl/content";

export const metadata: Metadata = { title: "Weak spots" };

export default function ReviewPage() {
  return <Review questions={[...QUESTION_INDEX.values()].map((x) => x.q)} />;
}
