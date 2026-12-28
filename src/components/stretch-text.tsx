"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "@/lib/motion";
import { stretchWord, type Letter, type Point } from "@/lib/stretch";

/** The width letters have in the stylesheet (.display). They always settle back to it. */
const REST = 110;
const SWEEP = { delay: 1100, time: 1900 };

type Word = { box: HTMLElement; spans: HTMLElement[]; letters: Letter[]; widths: number[]; drawn: number[] };

function measure(root: HTMLElement): Word[] {
  const words = [...root.querySelectorAll<HTMLElement>("[data-word]")];
  for (const box of words) {
    box.style.width = "";
    for (const span of box.children) (span as HTMLElement).style.fontStretch = "";
  }
  const measured = words.map((box) => {
    const spans = [...box.children] as HTMLElement[];
    return {
      box,
      width: getComputedStyle(box).width,
      spans,
      letters: spans.map((span) => ({
        x: box.offsetLeft + span.offsetLeft + span.offsetWidth / 2,
        y: box.offsetTop + box.offsetHeight / 2,
        size: span.offsetWidth,
      })),
      widths: spans.map(() => REST),
      drawn: spans.map(() => REST),
    };
  });
  // Fixing each word's length keeps the lines from ever re-wrapping while letters move.
  for (const { box, width } of measured) box.style.width = width;
  return measured;
}

/**
 * Text whose letters widen near the mouse. One sweep plays by itself, so touch screens see it too.
 * With `rise`, the words also arrive one by one when the page opens.
 */
export function StretchText({ text, rise = false }: { text: string; rise?: boolean }) {
  const root = useRef<HTMLSpanElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const element = root.current;
    if (!element || !motion) return;

    let words: Word[] = [];
    let pointer: Point | null = null;
    let frame = 0;
    let sweepStart = 0;
    let reach = 100;

    function draw(now: number) {
      let moving = false;
      if (sweepStart) {
        const progress = (now - sweepStart) / SWEEP.time;
        if (progress < 1) {
          pointer = { x: element!.offsetWidth * progress, y: element!.offsetHeight * progress };
          moving = true;
        } else {
          pointer = null;
          sweepStart = 0;
        }
      }
      for (const word of words) {
        const targets = pointer ? stretchWord(word.letters, pointer, REST, reach) : null;
        word.spans.forEach((span, i) => {
          const gap = (targets?.[i] ?? REST) - word.widths[i];
          word.widths[i] += gap * 0.18;
          if (Math.abs(gap) > 0.6) moving = true;
          // Whole steps let the browser reuse letters it has already drawn.
          const step = Math.round(word.widths[i] / 2) * 2;
          if (step !== word.drawn[i]) {
            word.drawn[i] = step;
            span.style.fontStretch = `${step}%`;
          }
        });
      }
      frame = moving ? requestAnimationFrame(draw) : 0;
    }

    const wake = () => {
      frame ||= requestAnimationFrame(draw);
    };

    function follow(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const box = element!.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      const near = x > -reach && y > -reach && x < box.width + reach && y < box.height + reach;
      if (!near && !pointer) return;
      sweepStart = 0;
      pointer = near ? { x, y } : null;
      wake();
    }

    let width = 0;
    const observer = new ResizeObserver(() => {
      if (element.offsetWidth === width) return;
      width = element.offsetWidth;
      words = measure(element);
      reach = parseFloat(getComputedStyle(element).fontSize) * 2.1;
    });

    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    document.fonts.ready.then(() => {
      if (stopped) return;
      observer.observe(element);
      timer = setTimeout(() => {
        if (pointer) return;
        sweepStart = performance.now();
        wake();
      }, SWEEP.delay);
    });
    addEventListener("pointermove", follow, { passive: true });

    return () => {
      stopped = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("pointermove", follow);
    };
  }, [motion, text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={root} aria-hidden="true" className="relative block">
        {text.split(" ").map((word, index, all) => (
          <span
            key={index}
            data-word
            className={rise ? "word word-rise" : "word"}
            style={rise ? { animationDelay: `${120 + index * 70}ms` } : undefined}
          >
            {[...(index < all.length - 1 ? `${word} ` : word)].map((letter, i) => (
              <span key={i}>{letter}</span>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}
