"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const LESS_MOTION = "(prefers-reduced-motion: reduce)";

function subscribe(listener: () => void) {
  const query = matchMedia(LESS_MOTION);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** False when the visitor has asked their device for less movement. */
export function useMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => !matchMedia(LESS_MOTION).matches,
    () => false,
  );
}

/** Tells a component whether enough of it is on screen to be worth animating. */
export function useInView<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView] as const;
}
