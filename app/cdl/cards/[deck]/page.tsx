import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FlashcardDeck } from "@cdl/components/Flashcards";
import { allDecks, getDeck } from "@cdl/content/decks";
import { Suspense } from "react";
import { PageLoading } from "@cdl/components/ui";

type Params = Promise<{ deck: string }>;

export function generateStaticParams() {
  return allDecks().map((d) => ({ deck: d.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const d = getDeck((await params).deck);
  return { title: d ? `${d.title} flashcards` : "Flashcards" };
}

async function DeckPageBody({ params }: { params: Params }) {
  const deck = getDeck((await params).deck);
  if (!deck) notFound();
  return <FlashcardDeck deck={deck} />;
}

// Reading params suspends; the boundary keeps client navigation instant.
export default function DeckPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <DeckPageBody params={params} />
    </Suspense>
  );
}
