/** The narrowest and widest the typeface goes, in percent. */
export const NARROW = 75;
export const WIDE = 125;

export type Letter = { x: number; y: number; size: number };
export type Point = { x: number; y: number };

/**
 * How wide each letter of one word should be drawn. Letters near the pointer get wider
 * and the rest of the word gets narrower, so the word itself keeps its length.
 */
export function stretchWord(letters: Letter[], pointer: Point, rest: number, reach: number): number[] {
  const pull = letters.map(({ x, y }) => {
    const distance = Math.hypot(pointer.x - x, pointer.y - y) / reach;
    return Math.exp(-distance * distance * 2.5);
  });
  const length = letters.reduce((sum, letter) => sum + letter.size, 0);
  const average = letters.reduce((sum, letter, i) => sum + pull[i] * letter.size, 0) / (length || 1);
  const strength = (WIDE - NARROW) * 1.1;
  return pull.map((value) =>
    Math.min(WIDE, Math.max(NARROW, rest + (value - average) * strength)),
  );
}
