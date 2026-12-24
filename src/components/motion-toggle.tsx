"use client";

import { setMotion, useMotion } from "@/lib/motion";

export function MotionToggle() {
  const motion = useMotion();

  return (
    <button
      type="button"
      onClick={() => setMotion(!motion)}
      aria-label={motion ? "Pause animations" : "Play animations"}
      title={motion ? "Pause animations" : "Play animations"}
      className="grid size-10 cursor-pointer place-items-center rounded-full border border-current opacity-75 hover:opacity-100"
    >
      <svg viewBox="0 0 16 16" className="size-4 fill-current" aria-hidden="true">
        <path d={motion ? "M3 2h3.5v12H3zM9.5 2H13v12H9.5z" : "M4 2l10 6-10 6z"} />
      </svg>
    </button>
  );
}
