"use client";

import { useEffect, useState } from "react";
import { useInView, useMotion } from "@/lib/motion";

// The agent's lines follow the instructions it was given: accept corrections,
// read everything back, and save only after a yes.
const lines = [
  { who: "Caller", text: "Actually, my last name is spelled D-A-V-I-S.", time: 2600 },
  { who: "Agent", text: "Got it, D-A-V-I-S.", time: 1700 },
  { who: "Agent", text: "Let me read that back to make sure I've got it right.", time: 2500 },
  { who: "Caller", text: "Yes, that's all correct.", time: 1800 },
] as const;

const BARS = 40;

export function CallVisual() {
  const [ref, inView] = useInView<HTMLDivElement>(0.5);
  const [line, setLine] = useState(0);
  const motion = useMotion();
  const live = motion && inView;
  const finished = line >= lines.length;
  const speaker = live && !finished ? lines[line].who : null;

  useEffect(() => {
    if (!live || finished) return;
    const timer = setTimeout(() => setLine(line + 1), lines[line].time);
    return () => clearTimeout(timer);
  }, [live, finished, line]);

  return (
    <div ref={ref} className="rounded-3xl bg-surface p-5 sm:p-7">
      <div className="flex items-center justify-between gap-4 text-sm">
        <p className="text-muted">Example call, shortened</p>
        <button
          type="button"
          disabled={!motion || !finished}
          onClick={() => setLine(0)}
          className="cursor-pointer rounded-full border border-current px-3 py-1 font-medium hover:bg-ink hover:text-ground disabled:invisible"
        >
          Replay
        </button>
      </div>
      <div aria-hidden="true" data-speaker={speaker ?? "none"} className="wave my-5 flex h-20 items-center gap-[3px]">
        {Array.from({ length: BARS }, (_, index) => {
          // Louder in the middle, uneven at the edges, like a voice.
          const height = 0.35 + 0.65 * Math.sin((Math.PI * (index + 1)) / (BARS + 1)) * (0.6 + 0.4 * Math.sin(index * 2.4));
          return (
            <span
              key={index}
              style={{
                height: `${(height * 100).toFixed(1)}%`,
                animationDuration: `${420 + ((index * 137) % 380)}ms`,
                animationDelay: `${-((index * 211) % 700)}ms`,
              }}
            />
          );
        })}
      </div>
      <ol className="space-y-3">
        {lines.map((item, index) => (
          <li
            key={item.text}
            className={`flex gap-3 transition-[opacity,transform] duration-500 ${motion && index > line ? "translate-y-3 opacity-0" : ""}`}
          >
            <span className="w-14 shrink-0 text-sm leading-7 text-muted">{item.who}</span>
            <span>{item.text}</span>
          </li>
        ))}
      </ol>
      <p
        className={`mt-5 w-fit rounded-full bg-accent px-4 py-1.5 font-bold text-ground transition-[opacity,scale] duration-500 ${motion && !finished ? "scale-75 opacity-0" : ""}`}
      >
        Patient record saved
      </p>
    </div>
  );
}
