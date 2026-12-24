"use client";

import type { PointerEvent, ReactNode } from "react";

/** A button that leans towards the mouse when it gets close, then springs back. */
export function MagneticLink({ href, children }: { href: string; children: ReactNode }) {
  function pull(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const area = event.currentTarget;
    const box = area.getBoundingClientRect();
    area.style.setProperty("--pull-x", `${event.clientX - box.left - box.width / 2}px`);
    area.style.setProperty("--pull-y", `${event.clientY - box.top - box.height / 2}px`);
    area.dataset.pulled = "true";
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    delete event.currentTarget.dataset.pulled;
  }

  return (
    <div className="magnet -m-10 w-fit p-10" onPointerMove={pull} onPointerLeave={release}>
      <a
        href={href}
        className="magnet-button inline-block rounded-full bg-glow px-6 py-3.5 text-[1.0625rem] font-bold text-band sm:px-8 sm:py-4 sm:text-xl"
      >
        <span className="magnet-label inline-block">{children}</span>
      </a>
    </div>
  );
}
