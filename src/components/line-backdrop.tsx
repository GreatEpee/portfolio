"use client";

import { useEffect, useRef } from "react";
import { createLineField } from "@/lib/line-field";
import { useMotion } from "@/lib/motion";

/** Fills its parent with moving lines. The parent needs `relative` and `isolate`. */
export function LineBackdrop({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas?.parentElement;
    if (!canvas || !area) return;
    const field = createLineField(canvas, getComputedStyle(canvas).getPropertyValue("--glow").trim());
    if (!field) return;

    const resizer = new ResizeObserver(() => field.resize());
    resizer.observe(canvas);
    if (!motion) return () => resizer.disconnect();

    let onScreen = false;
    const update = () => (onScreen && !document.hidden ? field.start() : field.stop());
    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    const position = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return [event.clientX - box.left, event.clientY - box.top] as const;
    };
    const onMove = (event: PointerEvent) => field.point(...position(event));
    const onDown = (event: PointerEvent) => field.ripple(...position(event));

    // One wave sweeps across as the page opens.
    field.ripple(0, canvas.clientHeight / 2);
    watcher.observe(canvas);
    document.addEventListener("visibilitychange", update);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerdown", onDown);
    return () => {
      field.stop();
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
