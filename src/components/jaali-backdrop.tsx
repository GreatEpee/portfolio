"use client";

import { useEffect, useRef } from "react";
import { createJaali } from "@/lib/jaali";
import { useMotion } from "@/lib/motion";

/** Fills its parent with the lattice. The parent needs `relative` and `isolate`. */
export function JaaliBackdrop({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas?.parentElement;
    if (!canvas || !area) return;
    const jaali = createJaali(canvas);
    if (!jaali) return;

    const resizer = new ResizeObserver(() => jaali.resize());
    resizer.observe(canvas);
    if (!motion) return () => resizer.disconnect();

    let onScreen = false;
    const update = () => (onScreen && !document.hidden ? jaali.start() : jaali.stop());
    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    const position = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return [event.clientX - box.left, event.clientY - box.top] as const;
    };
    const onMove = (event: PointerEvent) => jaali.point(...position(event));
    const onDown = (event: PointerEvent) => jaali.ripple(...position(event));

    // One ring sweeps across as the page opens.
    jaali.ripple(0, canvas.clientHeight / 2);
    watcher.observe(canvas);
    document.addEventListener("visibilitychange", update);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerdown", onDown);
    return () => {
      jaali.stop();
      resizer.disconnect();
      watcher.disconnect();
      document.removeEventListener("visibilitychange", update);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerdown", onDown);
    };
  }, [motion]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 h-full w-full ${className}`}
    />
  );
}
