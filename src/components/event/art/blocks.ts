// The event's world is built from blocks: every cube is three flat faces, seen from above at an angle. The page shows
// them as SVG and the share card draws the same ones on a canvas, so nothing here knows about either.

export interface Shape {
  /** x, y, x, y, ... */
  points: number[];
  fill: string;
}

export type Motion = "bob" | "jump" | "flicker" | "sway" | "glow";

/** Shapes that move together. */
export interface Part {
  shapes: Shape[];
  motion?: Motion;
  /** Seconds, so that not everyone moves at once. */
  delay?: number;
}

export type Side = "left" | "right";

const COS = Math.sqrt(3) / 2;
const round = (n: number) => Math.round(n * 10) / 10;

/** x goes down to the right, y goes down to the left, z goes up. */
const project = (x: number, y: number, z: number): [number, number] => [round((x - y) * COS), round((x + y) / 2 - z)];

const quad = (fill: string, ...corners: [number, number, number][]): Shape => ({ points: corners.flatMap((corner) => project(...corner)), fill });

/** Towards white above 0, towards the night below it. */
export const shade = (color: string, amount: number): string => {
  const target = amount > 0 ? [255, 255, 255] : [6, 16, 48];
  const mixed = [1, 3, 5].map((i, n) => {
    const value = parseInt(color.slice(i, i + 2), 16);
    return Math.round(value + (target[n] - value) * Math.abs(amount));
  });
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
};

/** A cube from (x, y, z), `w` along x, `d` along y and `h` up. */
export const block = (x: number, y: number, z: number, w: number, d: number, h: number, color: string): Shape[] => [
  quad(shade(color, 0.22), [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]),
  quad(color, [x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]),
  quad(shade(color, -0.28), [x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]),
];

/**
 * Something flat on a wall, such as a window. `at` is where that wall is, `from` how far along it, both in the
 * world's own numbers. "left" is the wall that faces down to the left.
 */
export const panel = (side: Side, at: number, from: number, z: number, width: number, height: number, color: string): Shape =>
  side === "left"
    ? quad(color, [from, at, z], [from + width, at, z], [from + width, at, z + height], [from, at, z + height])
    : quad(color, [at, from, z], [at, from + width, z], [at, from + width, z + height], [at, from, z + height]);

/** Something flat on the ground. */
export const tile = (x: number, y: number, z: number, w: number, d: number, color: string): Shape =>
  quad(color, [x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]);

/** What a picture needs to show all of its parts: x, y, width, height. */
export const boundsOf = (parts: Part[], margin = 4): [number, number, number, number] => {
  const all = parts.flatMap(({ shapes }) => shapes.flatMap(({ points }) => points));
  const xs = all.filter((_, i) => i % 2 === 0);
  const ys = all.filter((_, i) => i % 2 === 1);
  const left = Math.floor(Math.min(...xs)) - margin;
  const top = Math.floor(Math.min(...ys)) - margin;
  return [left, top, Math.ceil(Math.max(...xs)) + margin - left, Math.ceil(Math.max(...ys)) + margin - top];
};
