// A small maze: carved with a random walk, then solved with A*.
export type Maze = { columns: number; rows: number; open: Set<number>[] };

/** A repeatable random number generator, so a seed always gives the same maze. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function neighbours(cell: number, columns: number, rows: number): number[] {
  const x = cell % columns;
  const y = Math.floor(cell / columns);
  return [
    x > 0 ? cell - 1 : -1,
    x < columns - 1 ? cell + 1 : -1,
    y > 0 ? cell - columns : -1,
    y < rows - 1 ? cell + columns : -1,
  ].filter((next) => next >= 0);
}

export function generateMaze(columns: number, rows: number, random: () => number): Maze {
  const open = Array.from({ length: columns * rows }, () => new Set<number>());
  const seen = new Set([0]);
  const stack = [0];
  while (stack.length > 0) {
    const cell = stack[stack.length - 1];
    const choices = neighbours(cell, columns, rows).filter((next) => !seen.has(next));
    if (choices.length === 0) {
      stack.pop();
      continue;
    }
    const next = choices[Math.floor(random() * choices.length)];
    open[cell].add(next);
    open[next].add(cell);
    seen.add(next);
    stack.push(next);
  }
  return { columns, rows, open };
}

/** A* from the first cell to the last. Returns every cell it looked at, in order, and the path. */
export function solveMaze({ columns, open }: Maze): { visited: number[]; path: number[] } {
  const goal = open.length - 1;
  const guess = (cell: number) =>
    Math.abs((goal % columns) - (cell % columns)) +
    Math.abs(Math.floor(goal / columns) - Math.floor(cell / columns));
  const cost = new Map([[0, 0]]);
  const from = new Map<number, number>();
  const frontier = new Set([0]);
  const visited: number[] = [];

  while (frontier.size > 0) {
    let cell = -1;
    let best = Infinity;
    for (const candidate of frontier) {
      const score = (cost.get(candidate) ?? Infinity) + guess(candidate);
      if (score < best) {
        best = score;
        cell = candidate;
      }
    }
    frontier.delete(cell);
    visited.push(cell);
    if (cell === goal) break;
    for (const next of open[cell]) {
      const nextCost = (cost.get(cell) ?? 0) + 1;
      if (nextCost < (cost.get(next) ?? Infinity)) {
        cost.set(next, nextCost);
        from.set(next, cell);
        frontier.add(next);
      }
    }
  }

  const path = [goal];
  while (path[0] !== 0) path.unshift(from.get(path[0]) ?? 0);
  return { visited, path };
}
