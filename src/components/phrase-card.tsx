"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TranslateMorph, type Language } from "@/components/translate-morph";
import type { Phrase } from "@/content/phrases";
import { useInView, useMotion } from "@/lib/motion";

const READING_TIME = { urdu: 2400, english: 3800 };

export function PhraseCard({ phrases }: { phrases: Phrase[] }) {
  const [index, setIndex] = useState(0);
  const [language, setLanguage] = useState<Language>("urdu");
  const [ref, inView] = useInView<HTMLDivElement>();
  const motion = useMotion();

  function advance() {
    if (language === "urdu") {
      setLanguage("english");
    } else {
      setIndex((index + 1) % phrases.length);
      setLanguage("urdu");
    }
  }

  useEffect(() => {
    if (!motion || !inView) return;
    const timer = setTimeout(() => {
      if (language === "urdu") {
        setLanguage("english");
      } else {
        setIndex((index + 1) % phrases.length);
        setLanguage("urdu");
      }
    }, READING_TIME[language]);
    return () => clearTimeout(timer);
  }, [motion, inView, language, index, phrases.length]);

  return (
    <div ref={ref}>
      <p
        aria-live={motion ? "off" : "polite"}
        className="min-h-[3.3em] text-[clamp(1.75rem,3.6vw,3rem)] font-bold leading-[1.1] tracking-tight text-glow"
      >
        <TranslateMorph phrase={phrases[index]} language={language} />
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={advance}
          className="cursor-pointer rounded-full border border-band-muted px-5 py-2 hover:border-glow hover:text-glow"
        >
          {language === "urdu" ? "Translate" : "Another sentence"}
        </button>
        <p className="text-sm text-band-muted">
          From the test set for my{" "}
          <Link
            href="/work/roman-urdu-translator"
            className="underline underline-offset-4 hover:text-band-ink"
          >
            Roman Urdu translator
          </Link>
          . You can type your own there.
        </p>
      </div>
    </div>
  );
}
