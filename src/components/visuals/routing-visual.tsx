"use client";

import { useEffect, useState } from "react";
import { useInView, useMotion } from "@/lib/motion";

const questions = [
  { text: "What is the policy on vacations?", tool: "handbook" },
  { text: "What's the weather in Lahore?", tool: "web" },
  { text: "What is a cabal?", tool: "handbook" },
] as const;

const tools = {
  handbook: { label: "Handbook", x: 90, result: "Gets the 3 closest passages", path: "M200 52 C200 110 90 84 90 146" },
  web: { label: "Web search", x: 310, result: "Gets 2 live results", path: "M200 52 C200 110 310 84 310 146" },
};

export function RoutingVisual() {
  const [ref, inView] = useInView<HTMLDivElement>();
  const [active, setActive] = useState(0);
  const [chosen, setChosen] = useState(false);
  const motion = useMotion();
  const question = questions[active];

  useEffect(() => {
    if (!motion || !inView || chosen) return;
    const timer = setTimeout(() => setActive((active + 1) % questions.length), 3200);
    return () => clearTimeout(timer);
  }, [motion, inView, chosen, active]);

  return (
    <div ref={ref}>
      <p className="mb-3 text-sm text-muted">Pick a question to see where the agent is meant to look</p>
      <div className="flex flex-col gap-2">
        {questions.map((item, index) => (
          <button
            key={item.text}
            type="button"
            aria-pressed={index === active}
            onClick={() => {
              setActive(index);
              setChosen(true);
            }}
            className="cursor-pointer rounded-xl border border-line px-4 py-3 text-left transition-[background-color,color,transform] duration-300 hover:border-accent aria-pressed:translate-x-2 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-ground"
          >
            {item.text}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 400 212" className="mt-4 w-full overflow-visible" role="img" aria-label={`The agent sends this question to: ${tools[question.tool].label}`}>
        {Object.values(tools).map((tool) => (
          <path key={tool.label} d={tool.path} className="fill-none stroke-line" strokeWidth="2" />
        ))}
        <path key={active} d={tools[question.tool].path} pathLength="1" className="comet fill-none stroke-accent" strokeWidth="5" strokeLinecap="round" />
        <rect x="140" y="12" width="120" height="42" rx="21" className="fill-ink" />
        <text x="200" y="39" textAnchor="middle" className="fill-ground text-[17px] font-bold">Agent</text>
        {Object.entries(tools).map(([name, tool]) => {
          const lit = name === question.tool;
          return (
            <g key={name} className={`transition-opacity duration-500 ${lit ? "delay-500" : "opacity-45"}`}>
              <rect x={tool.x - 78} y="146" width="156" height="44" rx="12" strokeWidth="2" className={`transition-[fill,stroke] duration-300 ${lit ? "fill-accent stroke-accent delay-500" : "fill-transparent stroke-line"}`} />
              <text x={tool.x} y="174" textAnchor="middle" className={`text-[17px] font-bold transition-[fill] duration-300 ${lit ? "fill-ground delay-500" : "fill-ink"}`}>
                {tool.label}
              </text>
            </g>
          );
        })}
      </svg>
      <p key={question.text} className="arrive text-center font-medium">{tools[question.tool].result}</p>
    </div>
  );
}
