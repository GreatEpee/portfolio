"use client";

import { useEffect, useRef, useState } from "react";
import { generateMaze, seededRandom, solveMaze, type Maze } from "@/lib/maze";
import { useInView, useMotion } from "@/lib/motion";

const COLUMNS = 32;
const ROWS = 18;
const CELL = 24;
const FRAME_TIME = 24;

function drawMaze(context: CanvasRenderingContext2D, maze: Maze, cells: number[], path: number[], ink: string, trail: string) {
  const at = (cell: number) => [(cell % COLUMNS) * CELL, Math.floor(cell / COLUMNS) * CELL] as const;
  context.clearRect(0, 0, COLUMNS * CELL, ROWS * CELL);

  cells.forEach((cell, index) => {
    const [x, y] = at(cell);
    context.fillStyle = `rgb(47 158 112 / ${0.16 + 0.34 * (index / cells.length)})`;
    context.fillRect(x, y, CELL, CELL);
  });

  context.strokeStyle = ink;
  context.lineWidth = 2;
  context.beginPath();
  maze.open.forEach((open, cell) => {
    const [x, y] = at(cell);
    if (cell % COLUMNS < COLUMNS - 1 && !open.has(cell + 1)) {
      context.moveTo(x + CELL, y);
      context.lineTo(x + CELL, y + CELL);
    }
    if (cell + COLUMNS < maze.open.length && !open.has(cell + COLUMNS)) {
      context.moveTo(x, y + CELL);
      context.lineTo(x + CELL, y + CELL);
    }
  });
  context.stroke();

  if (path.length > 1) {
    context.strokeStyle = trail;
    context.lineWidth = 8;
    context.lineCap = context.lineJoin = "round";
    context.beginPath();
    path.forEach((cell) => {
      const [x, y] = at(cell);
      context.lineTo(x + CELL / 2, y + CELL / 2);
    });
    context.stroke();
  }
}

export function MazeVisual() {
  const [ref, inView] = useInView<HTMLButtonElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [seed, setSeed] = useState(7);
  const motion = useMotion();

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context || !canvas.current) return;
    const style = getComputedStyle(canvas.current);
    const ink = style.color;
    const trail = style.getPropertyValue("--trail");
    const maze = generateMaze(COLUMNS, ROWS, seededRandom(seed));
    const { visited, path } = solveMaze(maze);
    if (!motion) {
      drawMaze(context, maze, visited, path, ink, trail);
      return;
    }
    if (!inView) return;

    let step = 0;
    const searchPerFrame = Math.max(1, Math.ceil(visited.length / 150));
    const timer = setInterval(() => {
      step += 1;
      const searched = Math.min(visited.length, step * searchPerFrame);
      const walked = Math.max(0, (step - Math.ceil(visited.length / searchPerFrame)) * 2);
      drawMaze(context, maze, visited.slice(0, searched), path.slice(0, walked), ink, trail);
      if (walked >= path.length) clearInterval(timer);
    }, FRAME_TIME);
    return () => clearInterval(timer);
  }, [seed, motion, inView]);

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => setSeed(seed + 1)}
      aria-label="Make and solve a new maze"
      className="group relative block w-full cursor-pointer"
    >
      <canvas ref={canvas} width={COLUMNS * CELL} height={ROWS * CELL} className="block w-full bg-surface text-ink" />
      <span className="absolute bottom-3 right-3 rounded-full bg-ink px-3 py-1 text-sm font-medium text-ground group-hover:bg-accent">
        New maze
      </span>
    </button>
  );
}
