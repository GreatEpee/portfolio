"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import demuraScreen from "@/images/demura-screen.jpg";
import { createDenoiser } from "@/lib/denoise";
import { useInView, useMotion } from "@/lib/motion";

const STEPS = 30; // the app's own setting
const STEP_TIME = 85;
const PHOTO = { top: 0.172, height: 0.612 }; // where the photo sits inside the screenshot

export function DemuraVisual() {
  const [ref, inView] = useInView<HTMLDivElement>(0.5);
  const canvas = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(STEPS);
  const motion = useMotion();
  const playing = motion && inView && loaded;

  useEffect(() => {
    if (!playing || !canvas.current || !image.current) return;
    const draw = createDenoiser(canvas.current, image.current, PHOTO);
    if (!draw) return;
    let current = 0;
    draw(0);
    const timer = setInterval(() => {
      current += 1;
      draw(current / STEPS);
      setStep(current);
      if (current === STEPS) clearInterval(timer);
    }, STEP_TIME);
    return () => {
      clearInterval(timer);
      setStep(STEPS);
    };
  }, [playing, run]);

  function tilt(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--tilt-x", String((event.clientX - box.left) / box.width - 0.5));
    event.currentTarget.style.setProperty("--tilt-y", String((event.clientY - box.top) / box.height - 0.5));
  }

  function settle(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty("--tilt-x");
    event.currentTarget.style.removeProperty("--tilt-y");
  }

  return (
    <figure ref={ref} className="mx-auto w-fit">
      <div className="tilt-area p-4" onPointerMove={tilt} onPointerLeave={settle}>
        <div className="tilt relative w-56 overflow-hidden rounded-[2.2rem] border-[7px] border-[#0b0f14] bg-black shadow-[0_40px_70px_-25px_rgb(10_25_50/0.65)] sm:w-64">
          <Image
            ref={image}
            src={demuraScreen}
            alt="The Demura app showing a try-on result: a man on wooden steps in a white printed T-shirt and dark trousers"
            sizes="16rem"
            className="w-full"
            onLoad={() => setLoaded(true)}
          />
          <canvas
            ref={canvas}
            width={165}
            height={220}
            aria-hidden="true"
            className="absolute inset-x-0 w-full transition-opacity duration-500"
            style={{ top: "17.2%", height: "61.2%", opacity: step < STEPS ? 1 : 0 }}
          />
          <span aria-hidden="true" className="tilt-glare absolute inset-0" />
        </div>
      </div>
      <figcaption className="mt-2 flex max-w-72 items-start justify-between gap-4 text-sm text-muted">
        <span>
          A real result from the app. The noise shows how a diffusion model works, step by step.
        </span>
        <button
          type="button"
          disabled={!motion}
          onClick={() => {
            setStep(0);
            setRun(run + 1);
          }}
          className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-current px-3 py-1 font-medium tabular-nums text-ink hover:bg-ink hover:text-ground disabled:hidden"
        >
          {step < STEPS ? `Step ${step}/${STEPS}` : "Replay"}
        </button>
      </figcaption>
    </figure>
  );
}
