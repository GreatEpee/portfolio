"use client";

import Link from "next/link";
import { useState } from "react";
import type { Phrase } from "@/content/phrases";

export function PhraseCard({ phrases }: { phrases: Phrase[] }) {
  const [index, setIndex] = useState(0);
  const phrase = phrases[index];

  return (
    <div>
      <div aria-live="polite" className="min-h-52 sm:min-h-48">
        <p
          lang="ur-Latn"
          className="text-3xl font-medium leading-tight text-marigold sm:text-4xl"
        >
          {phrase.romanUrdu}
        </p>
        <p className="mt-4 text-lg">{phrase.english}</p>
      </div>
      <p className="mt-4 text-sm text-band-muted">
        From the test set for my{" "}
        <Link
          href="/work/roman-urdu-translator"
          className="underline underline-offset-4 hover:text-band-ink"
        >
          Roman Urdu translator
        </Link>
        .
      </p>
      <button
        type="button"
        onClick={() => setIndex((index + 1) % phrases.length)}
        className="mt-4 cursor-pointer rounded-md border border-band-muted px-4 py-2 hover:border-marigold hover:text-marigold"
      >
        Another sentence
      </button>
    </div>
  );
}
