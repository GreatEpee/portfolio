"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { STORAGE_KEY } from "./motion-script";

const listeners = new Set<() => void>();

function readChoice(): "on" | "off" {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "on" || saved === "off") return saved;
  } catch {
    // Storage can be blocked. Fall back to the device setting.
  }
  return matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on";
}

function subscribe(listener: () => void) {
  // The not-found page is drawn in the browser, where the script in <head> never runs.
  document.documentElement.dataset.motion ??= readChoice();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** True when the visitor is happy to see movement. */
export function useMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.motion === "on",
    () => false,
  );
}

export function setMotion(on: boolean) {
  const value = on ? "on" : "off";
  document.documentElement.dataset.motion = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Storage can be blocked. The choice then lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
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
