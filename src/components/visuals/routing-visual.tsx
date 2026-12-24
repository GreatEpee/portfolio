"use client";

import { useEffect, useState } from "react";
import { useInView, useMotion } from "@/lib/motion";

const questions = [
  { text: "What is the policy on vacations?", tool: "handbook" },
  { text: "What's the weather in Lahore?", tool: "web" },
  { text: "What is a cabal?", tool: "handbook" },
] as const;

const tools = {
  handbook: {
    name: "Pinecone",
    detail: "82 handbook chunks",
    x: 92,
    call: "M168 68 C168 112 76 100 76 150",
    reply: "M108 150 C108 112 188 116 188 68",
    result: "The 3 closest chunks go back to the agent, which writes the answer",
  },
  web: {
    name: "Tavily",
    detail: "live web search",
    x: 308,
    call: "M212 68 C212 116 292 112 292 150",
    reply: "M324 150 C324 100 232 112 232 68",
    result: "2 web results go back to the agent, which writes the answer",
  },
};

export function RoutingVisual() {
  const [ref, inView] = useInView<HTMLDivElement>();
  const [active, setActive] = useState(0);
  const [chosen, setChosen] = useState(false);
  const motion = useMotion();
  const question = questions[active];
  const target = tools[question.tool];

  useEffect(() => {
    if (!motion || !inView || chosen) return;
    const timer = setTimeout(() => setActive((active + 1) % questions.length), 4200);
    return () => clearTimeout(timer);
  }, [motion, inView, chosen, active]);

  return (
    <div ref={ref}>
      <p className="mb-3 text-sm text-muted">Pick a question to see which tool the agent should call</p>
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
            className="cursor-pointer rounded-xl border border-line px-4 py-2.5 text-left transition-[background-color,color,transform] duration-300 hover:border-accent aria-pressed:translate-x-2 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-ground"
          >
            {item.text}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 400 214"
        className="mt-5 w-full overflow-visible"
        role="img"
        aria-label={`The agent calls ${target.name}, ${target.detail}. ${target.result}.`}
      >
        {Object.values(tools).flatMap((tool) =>
          [tool.call, tool.reply].map((path) => (
            <path key={path} d={path} className="fill-none stroke-line" strokeWidth="2" />
          )),
        )}
        <g key={active} className="fill-none stroke-accent" strokeWidth="4.5" strokeLinecap="round">
          <path d={target.call} pathLength="1" className="comet" />
          <path d={target.reply} pathLength="1" className="comet comet-reply" />
        </g>
        <rect x="108" y="8" width="184" height="60" rx="16" className="fill-ink" />
        <text x="200" y="34" textAnchor="middle" className="fill-ground text-[17px] font-bold">
          LangGraph agent
        </text>
        <text x="200" y="54" textAnchor="middle" className="fill-ground text-[13px]">
          GPT-OSS 20B
        </text>
        {Object.entries(tools).map(([name, tool]) => {
          const lit = name === question.tool;
          const text = `transition-[fill] duration-300 ${lit ? "fill-ground delay-500" : "fill-ink"}`;
          return (
            <g key={name} className={`transition-opacity duration-500 ${lit ? "delay-500" : "opacity-60"}`}>
              <rect
                x={tool.x - 88}
                y="150"
                width="176"
                height="60"
                rx="16"
                strokeWidth="2"
                className={`transition-[fill,stroke] duration-300 ${lit ? "fill-accent stroke-accent delay-500" : "fill-ground stroke-line"}`}
              />
              <text x={tool.x} y="176" textAnchor="middle" className={`text-[17px] font-bold ${text}`}>
                {tool.name}
              </text>
              <text x={tool.x} y="196" textAnchor="middle" className={`text-[13px] ${text}`}>
                {tool.detail}
              </text>
            </g>
          );
        })}
      </svg>
      <p key={question.text} className="arrive mx-auto mt-3 max-w-[36ch] text-center">
        {target.result}
      </p>
    </div>
  );
}
