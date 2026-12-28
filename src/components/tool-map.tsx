"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { places, tools } from "@/content/tools";
import { useInView, useMotion } from "@/lib/motion";

type Choice = { side: "tool" | "place"; id: string };

const links = tools.flatMap((tool, row) =>
  tool.usedIn.map((id) => {
    const from = row + 0.5;
    const to = ((places.findIndex((place) => place.id === id) + 0.5) * tools.length) / places.length;
    return { tool: tool.name, place: id, path: `M0 ${from}C48 ${from} 52 ${to} 100 ${to}` };
  }),
);

const label =
  "block w-full cursor-pointer whitespace-nowrap py-1 transition-colors duration-300 data-[lit=false]:text-band-muted data-[lit=true]:text-glow hover:text-glow";

export function ToolMap() {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<Choice | null>(null);
  const motion = useMotion();
  const choice: Choice = picked ?? { side: "place", id: places[turn].id };

  useEffect(() => {
    if (!motion || !inView || picked) return;
    const timer = setTimeout(() => setTurn((turn + 1) % places.length), 2600);
    return () => clearTimeout(timer);
  }, [motion, inView, picked, turn]);

  const lit = links.filter((link) => link[choice.side] === choice.id);
  const choose = (side: Choice["side"], id: string) => ({
    onPointerEnter: () => setPicked({ side, id }),
    onFocus: () => setPicked({ side, id }),
    onClick: () => setPicked({ side, id }),
  });

  return (
    <div
      ref={ref}
      onPointerLeave={() => setPicked(null)}
      className="grid grid-cols-[auto_minmax(2.5rem,1fr)_auto] gap-x-2 text-[0.95rem] sm:gap-x-5 sm:text-xl"
      style={{ height: `${tools.length * 2.35}rem` }}
    >
      <ul className="grid auto-rows-fr items-center text-right">
        {tools.map((tool) => (
          <li key={tool.name}>
            <button
              type="button"
              data-lit={lit.some((link) => link.tool === tool.name)}
              className={`${label} text-right`}
              {...choose("tool", tool.name)}
            >
              {tool.name}
              <span className="sr-only">
                , used in {tool.usedIn.map((id) => places.find((place) => place.id === id)?.label).join(", ")}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <svg
        aria-hidden="true"
        viewBox={`0 0 100 ${tools.length}`}
        preserveAspectRatio="none"
        className="tool-lines h-full w-full overflow-visible"
      >
        {links.map((link) => (
          <path key={link.path} d={link.path} data-lit={lit.includes(link)} className="tool-line" />
        ))}
        {lit.map((link) => (
          <g key={`${choice.id} ${link.path}`}>
            <path d={link.path} className="tool-pulse tool-halo" />
            <path d={link.path} className="tool-pulse" />
          </g>
        ))}
      </svg>
      <ul className="grid auto-rows-fr items-center font-bold">
        {places.map((place) => {
          const shared = {
            "data-lit": lit.some((link) => link.place === place.id),
            className: `${label} text-left`,
            ...choose("place", place.id),
          };
          return (
            <li key={place.id}>
              {place.href ? (
                <Link href={place.href} {...shared}>
                  {place.label}
                </Link>
              ) : (
                <button type="button" {...shared}>
                  {place.label}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
