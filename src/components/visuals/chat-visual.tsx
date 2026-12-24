"use client";

import { useEffect, useState } from "react";
import { TranslateMorph } from "@/components/translate-morph";
import { phrases, toText } from "@/content/phrases";
import { useInView, useMotion } from "@/lib/motion";

const messages = [phrases[4], phrases[1], phrases[3]];

export function ChatVisual() {
  const [ref, inView] = useInView<HTMLDivElement>(0.5);
  const [translated, setTranslated] = useState([false, false, false]);
  const [played, setPlayed] = useState(false);
  const motion = useMotion();

  useEffect(() => {
    if (!motion || !inView || played) return;
    const timers = messages.map((_, index) =>
      setTimeout(() => {
        setTranslated((now) => now.map((value, i) => (i === index ? true : value)));
        if (index === messages.length - 1) setPlayed(true);
      }, 900 + index * 1300),
    );
    return () => timers.forEach(clearTimeout);
  }, [motion, inView, played]);

  return (
    <div ref={ref}>
      <ul className="flex flex-col gap-4">
        {messages.map((phrase, index) => (
          <li key={phrase.id} className={index % 2 === 0 ? "self-start pr-6" : "self-end pl-6"}>
            <button
              type="button"
              aria-pressed={translated[index]}
              aria-label={`${toText(phrase.urdu)} In English: ${toText(phrase.english)}`}
              onClick={() => {
                setPlayed(true);
                setTranslated(translated.map((value, i) => (i === index ? !value : value)));
              }}
              className={`cursor-pointer rounded-3xl px-5 py-4 text-left text-lg font-medium leading-snug transition-[background-color,color,transform] duration-700 hover:-translate-y-1 aria-pressed:bg-ink aria-pressed:text-ground sm:text-xl ${index % 2 === 0 ? "rounded-bl-md" : "rounded-br-md"} bg-surface`}
            >
              <TranslateMorph phrase={phrase} language={translated[index] ? "english" : "urdu"} />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-muted">Tap a message to translate it</p>
    </div>
  );
}
