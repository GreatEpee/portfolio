"use client";

import { useLayoutEffect, useRef } from "react";
import { toText, type Phrase, type Token } from "@/content/phrases";
import { useMotion } from "@/lib/motion";

export type Language = "urdu" | "english";

const DURATION = 950;
const STAGGER = 45;
const EASE = "cubic-bezier(0.6, 0, 0.15, 1)";

function chunks(root: HTMLElement, language: Language) {
  return [...root.querySelectorAll<HTMLElement>(`[data-language="${language}"] > span`)];
}

/** Moves every chunk to where its partner sits in the other language. */
function fly(root: HTMLElement, to: Language) {
  const arriving = chunks(root, to);
  const leaving = chunks(root, to === "english" ? "urdu" : "english");
  const spot = (element: HTMLElement) => ({ x: element.offsetLeft, y: element.offsetTop });

  const animate = (element: HTMLElement, partner: HTMLElement | undefined, index: number, arrives: boolean) => {
    const here = spot(element);
    const there = partner ? spot(partner) : { x: here.x, y: here.y + (arrives ? 24 : -24) };
    const dx = there.x - here.x;
    const dy = there.y - here.y;
    const away = { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 };
    const half = {
      transform: `translate(${dx / 2}px, ${dy / 2 - Math.min(34, 8 + Math.abs(dx) / 9)}px)`,
      opacity: 0.5,
    };
    const home = { transform: "none", opacity: 1 };
    element.animate(arrives ? [away, half, home] : [home, half, away], {
      duration: DURATION,
      delay: index * STAGGER,
      easing: EASE,
      fill: "backwards",
    });
  };

  const partnerIn = (list: HTMLElement[], element: HTMLElement) =>
    element.dataset.link ? list.find((other) => other.dataset.link === element.dataset.link) : undefined;

  arriving.forEach((element, index) => animate(element, partnerIn(leaving, element), index, true));
  leaving.forEach((element) => {
    // Leave in step with the partner that takes over.
    const partner = partnerIn(arriving, element);
    animate(element, partner, partner ? arriving.indexOf(partner) : 0, false);
  });
}

function Layer({ tokens, language, shown }: { tokens: Token[]; language: Language; shown: boolean }) {
  return (
    <span
      data-language={language}
      data-shown={shown}
      className="relative col-start-1 row-start-1 block data-[shown=false]:*:opacity-0"
    >
      {tokens.map((token, index) => (
        <span key={index} data-link={token.link} className="inline-block whitespace-pre">
          {index < tokens.length - 1 ? `${token.text} ` : token.text}
        </span>
      ))}
    </span>
  );
}

/** One sentence whose words fly between Roman Urdu and English. */
export function TranslateMorph({ phrase, language }: { phrase: Phrase; language: Language }) {
  const root = useRef<HTMLSpanElement>(null);
  const shown = useRef({ phrase, language });
  const motion = useMotion();

  useLayoutEffect(() => {
    const before = shown.current;
    shown.current = { phrase, language };
    if (!motion || !root.current) return;
    if (before.phrase !== phrase) {
      chunks(root.current, language).forEach((element, index) =>
        element.animate(
          [{ transform: "translateY(0.7em) rotate(4deg)", opacity: 0 }, { transform: "none", opacity: 1 }],
          { duration: 600, delay: index * 50, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards" },
        ),
      );
    } else if (before.language !== language) {
      fly(root.current, language);
    }
  }, [phrase, language, motion]);

  return (
    <>
      <span className="sr-only">
        {toText(phrase.urdu)} In English: {toText(phrase.english)}
      </span>
      <span ref={root} aria-hidden="true" className="grid">
        <Layer tokens={phrase.urdu} language="urdu" shown={language === "urdu"} />
        <Layer tokens={phrase.english} language="english" shown={language === "english"} />
      </span>
    </>
  );
}
