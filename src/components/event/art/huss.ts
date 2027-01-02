import { block, panel, shade, tile, type Part, type Shape } from "./blocks.ts";

// Huss Town and everyone in it. All drawn for SquadUp.

export const COLORS = {
  night: "#10194a",
  grass: "#2fbf5b",
  green: "#00b84a",
  lime: "#b9f23d",
  sun: "#ffc928",
  coral: "#ff5a5f",
  pink: "#ff6fb5",
  sky: "#37b6ff",
  road: "#3a4680",
  wood: "#a9633a",
  ink: "#10194a",
  white: "#ffffff",
};
const C = COLORS;

const LIT = "#ffe27a";
const DARK = "#26316b";

/* ---------- Huss, the mascot ---------- */

export const flame = (x: number, y: number, z: number, size = 1): Shape[] => [
  ...block(x, y, z, 12 * size, 12 * size, 6 * size, "#ff7a1a"),
  ...block(x + 2 * size, y + 2 * size, z + 6 * size, 8 * size, 8 * size, 6 * size, C.sun),
  ...block(x + 4 * size, y + 4 * size, z + 12 * size, 4 * size, 4 * size, 5 * size, "#fff1a8"),
];

export type Mood = "ready" | "cheering" | "resting" | "waving" | "thinking";

/** A green cube with a flame that never goes out. */
export const mascot = (x = 0, y = 0, mood: Mood = "ready", z = 0): Part[] => {
  const cheering = mood === "cheering";
  const thinking = mood === "thinking";
  const look = thinking ? 3 : 0; // up, for an idea
  const eyes: Shape[] =
    mood === "resting"
      ? [panel("left", y + 30, x + 5, z + 21, 7, 2, C.ink), panel("left", y + 30, x + 18, z + 21, 7, 2, C.ink)]
      : [
          panel("left", y + 30, x + 4, z + 19, 9, 10, C.white),
          panel("left", y + 30, x + 17, z + 19, 9, 10, C.white),
          panel("left", y + 30, x + 8, z + 20 + look, 4, 6, C.ink),
          panel("left", y + 30, x + 21, z + 20 + look, 4, 6, C.ink),
        ];
  return [
    {
      shapes: [
        ...block(x + 4, y + 9, z, 8, 12, 7, shade(C.green, -0.4)),
        ...block(x + 18, y + 9, z, 8, 12, 7, shade(C.green, -0.4)),
      ],
    },
    {
      motion: cheering ? "jump" : "bob",
      shapes: [
        ...block(x - 6, y + 11, z + (cheering ? 20 : 10), 6, 8, cheering ? 16 : 12, C.green),
        ...block(x, y, z + 7, 30, 30, 28, C.green),
        // The face and the headband
        ...eyes,
        ...(cheering || mood === "waving"
          ? [panel("left", y + 30, x + 9, z + 10, 12, 7, C.ink), panel("left", y + 30, x + 11, z + 10, 8, 3, C.coral)]
          : [panel("left", y + 30, x + 10, z + 12, 10, 3, C.ink)]),
        panel("left", y + 30, x + 1, z + 14, 4, 3, C.pink),
        panel("left", y + 30, x + 25, z + 14, 4, 3, C.pink),
        panel("left", y + 30, x, z + 30, 30, 3.5, C.sun),
        panel("right", x + 30, y, z + 30, 30, 3.5, shade(C.sun, -0.2)),
        ...(mood === "waving" ? [] : thinking ? block(x + 17, y + 30, z + 7, 7, 5, 7, C.green) : block(x + 30, y + 11, z + (cheering ? 20 : 10), 6, 8, cheering ? 16 : 12, C.green)),
      ],
    },
    ...(mood === "waving" ? [{ motion: "sway" as const, shapes: block(x + 30, y + 11, z + 22, 6, 8, 18, C.green) }] : []),
    { motion: cheering ? "jump" : "bob", shapes: flame(x + 9, y + 9, z + 35) },
  ];
};

/* ---------- People ---------- */

interface Look {
  skin: string;
  hair: string;
  top: string;
  legs: string;
  /** What's on their head. */
  style: "short" | "big" | "cap" | "bun";
  pose: "up" | "one-up" | "down";
  facing?: "left" | "right";
}

export const person = (x: number, y: number, look: Look, z = 0): Shape[] => {
  const { skin, hair, top, legs, style, pose, facing = "left" } = look;
  // Shoulders run along x for someone facing left and along y for someone facing right.
  const box = (a: number, b: number, h0: number, wide: number, deep: number, tall: number, color: string) =>
    facing === "left" ? block(x + a, y + b, z + h0, wide, deep, tall, color) : block(x + b, y + a, z + h0, deep, wide, tall, color);
  const face = (a: number, h0: number, wide: number, tall: number, color: string) =>
    facing === "left" ? panel("left", y + 9, x + a, z + h0, wide, tall, color) : panel("right", x + 9, y + a, z + h0, wide, tall, color);
  const arm = (a: number, up: boolean) => (up ? [...box(a, 2, 19, 3, 4, 6, top), ...box(a, 2, 25, 3, 4, 6, skin)] : [...box(a, 2, 17, 3, 4, 5, top), ...box(a, 2, 11, 3, 4, 6, skin)]);
  return [
    ...box(3, 2, 0, 4, 4, 11, legs),
    ...box(8, 2, 0, 4, 4, 11, legs),
    ...arm(0, pose === "up"),
    ...box(3, 1, 11, 9, 6, 11, top),
    ...box(3, 0, 22, 9, 9, 9, skin),
    face(5, 26, 1.6, 2.4, C.ink),
    face(8.6, 26, 1.6, 2.4, C.ink),
    face(5.6, 23.4, 4, 1.4, C.white),
    ...(style === "big" ? box(1, -2, 28, 13, 11, 9, hair) : box(2.5, -0.5, 29, 10, 10, 3, hair)),
    ...(style === "cap" ? box(2.5, 9, 29, 10, 4, 1.4, hair) : style === "bun" ? box(5, 2, 32, 5, 5, 5, hair) : []),
    ...arm(12, pose !== "down"),
  ];
};

const CROWD: Look[] = [
  { skin: "#8d5330", hair: "#1d1530", top: C.coral, legs: "#3350b8", style: "big", pose: "up" },
  { skin: "#5f3720", hair: C.sun, top: C.white, legs: "#232a5c", style: "cap", pose: "one-up", facing: "right" },
  { skin: "#c98a5e", hair: "#3a1f16", top: C.sun, legs: "#7a3fc4", style: "bun", pose: "up", facing: "right" },
  { skin: "#714426", hair: "#1d1530", top: C.sky, legs: "#f2f4ff", style: "short", pose: "one-up" },
  { skin: "#e8b48c", hair: "#a33b20", top: C.lime, legs: "#232a5c", style: "big", pose: "up" },
  { skin: "#4e2d1b", hair: "#ffffff", top: C.pink, legs: "#232a5c", style: "cap", pose: "up", facing: "right" },
];

/* ---------- Buildings and things ---------- */

const WALLS = [C.coral, C.sky, C.sun, C.pink, "#8f6bff", "#ff9140", "#25cfae"];

interface House {
  lit: boolean;
  wall?: string;
  floors?: number;
  size?: number;
}

export const house = (x: number, y: number, { lit, wall = C.coral, floors = 2, size = 34 }: House, z = 0): Shape[] => {
  const color = lit ? wall : shade(wall, -0.62);
  const glass = lit ? LIT : DARK;
  const tall = floors * 18 + 4;
  const window = size * 0.24;
  const shapes = [...block(x, y, z, size, size, tall, color)];
  for (let floor = 0; floor < floors; floor++) {
    const up = z + 7 + floor * 18;
    shapes.push(panel("left", y + size, x + size * 0.15, up, window, 9, glass));
    if (floor > 0) shapes.push(panel("left", y + size, x + size * 0.6, up, window, 9, glass));
    shapes.push(panel("right", x + size, y + size * 0.15, up, window, 9, shade(glass, -0.12)));
    shapes.push(panel("right", x + size, y + size * 0.6, up, window, 9, shade(glass, -0.12)));
  }
  shapes.push(panel("left", y + size, x + size * 0.58, z, size * 0.28, 14, shade(color, -0.45)));
  const roof = lit ? shade(wall, -0.3) : shade(wall, -0.75);
  return [
    ...shapes,
    ...block(x - 2, y - 2, z + tall, size + 4, size + 4, 4, roof),
    ...block(x + 4, y + 4, z + tall + 4, size - 8, size - 8, 6, roof),
  ];
};

export const tree = (x: number, y: number, z = 0, color = C.green): Shape[] => [
  ...block(x + 5, y + 5, z, 4, 4, 8, C.wood),
  ...block(x, y, z + 8, 14, 14, 11, color),
  ...block(x + 3, y + 3, z + 19, 8, 8, 7, shade(color, 0.12)),
];

const lamp = (x: number, y: number): Shape[] => [...block(x + 1, y + 1, 0, 2, 2, 24, "#56629e"), ...block(x - 1, y - 1, 24, 6, 6, 5, LIT)];

const speaker = (x: number, y: number): Shape[] => [
  ...block(x, y, 0, 16, 14, 34, "#232a5c"),
  panel("left", y + 14, x + 3, 4, 10, 11, C.sky),
  panel("left", y + 14, x + 5.5, 7, 5, 5, C.white),
  panel("left", y + 14, x + 3, 19, 10, 11, C.pink),
  panel("left", y + 14, x + 5.5, 22, 5, 5, C.white),
];

const FLOOR = [C.pink, C.sky, C.sun, C.lime, "#8f6bff"];

/** The dance floor, in tiles that light up in turns. */
const danceFloor = (x: number, y: number, across: number, size: number): Part[] => {
  const groups: Shape[][] = [[], [], []];
  for (let i = 0; i < across; i++) {
    for (let j = 0; j < across; j++) {
      groups[(i * 2 + j) % 3].push(tile(x + i * size + 1, y + j * size + 1, 3, size - 2, size - 2, FLOOR[(i * 3 + j * 2) % FLOOR.length]));
    }
  }
  return [
    { shapes: block(x - 2, y - 2, 0, across * size + 4, across * size + 4, 3, "#232a5c") },
    ...groups.map((shapes, i): Part => ({ shapes, motion: "glow", delay: i * 0.5 })),
  ];
};

/**
 * The whole town on its floating island. Everybody is out dancing, and one window upstairs is someone at their desk.
 * Huss is on the dance floor, unless he stands next to the picture.
 */
export const town = (withHuss = true): Part[] => {
  const size = 250;
  const ground: Shape[] = [
    ...block(18, 18, -44, size - 36, size - 36, 14, "#5b3a63"),
    ...block(8, 8, -30, size - 16, size - 16, 14, "#7a4a4f"),
    ...block(0, 0, -16, size, size, 16, C.grass),
    // Two roads
    tile(0, 62, 0, size, 26, C.road),
    tile(62, 0, 0, 26, size, C.road),
    ...Array.from({ length: 8 }, (_, i) => tile(8 + i * 31, 74, 0, 14, 2, "#8c98d6")),
    ...Array.from({ length: 8 }, (_, i) => tile(74, 8 + i * 31, 0, 2, 14, "#8c98d6")),
  ];
  const desk: Shape[] = [
    ...house(10, 10, { lit: false, wall: "#8f9bff", floors: 4, size: 42 }),
    // The one lit window, with someone at their desk
    panel("left", 52, 14, 58, 26, 16, LIT),
    panel("left", 52, 18, 58, 7, 7, C.coral),
    panel("left", 52, 19, 65, 5, 6, "#5f3720"),
    panel("left", 52, 18.5, 69, 6, 3, "#1d1530"),
    panel("left", 52, 29, 62, 8, 6, C.ink),
    panel("left", 52, 27, 58, 12, 2, C.wood),
  ];
  const dancers: [number, number][] = [[112, 112], [146, 106], [108, 148], [176, 130], [142, 154], [176, 172]];
  return [
    { shapes: ground },
    { shapes: desk },
    { shapes: house(104, 14, { lit: true, wall: C.coral, floors: 3, size: 38 }) },
    { shapes: house(154, 16, { lit: true, wall: C.sun, floors: 2, size: 36 }) },
    { shapes: house(202, 18, { lit: true, wall: C.sky, floors: 3, size: 36 }) },
    { shapes: house(14, 104, { lit: true, wall: C.pink, floors: 2, size: 38 }) },
    { shapes: house(14, 154, { lit: true, wall: "#25cfae", floors: 3, size: 36 }) },
    { shapes: house(16, 204, { lit: true, wall: "#ff9140", floors: 2, size: 34 }) },
    { shapes: [...lamp(94, 56), ...lamp(56, 94), ...lamp(194, 56), ...lamp(56, 196)] },
    { shapes: [...speaker(98, 94), ...speaker(196, 92)] },
    ...danceFloor(104, 108, 6, 17),
    ...[...dancers.keys()]
      .sort((a, b) => dancers[a][0] + dancers[a][1] - dancers[b][0] - dancers[b][1])
      .map((i): Part => ({ motion: i % 2 ? "jump" : "bob", delay: (i % 4) * 0.17, shapes: person(...dancers[i], CROWD[i], 3) })),
    { shapes: [...tree(94, 222), ...tree(224, 96), ...tree(228, 150, 0, "#1f9e4b"), ...tree(140, 230, 0, "#1f9e4b")] },
    ...(withHuss ? mascot(206, 210, "cheering") : []),
  ];
};

/* ---------- One day of the event: a plot in the town ---------- */

export type Plot = "lit" | "today" | "ahead" | "dark" | "park" | "empty";

/** Showing up lights the house of that day. A rest day is a park, and a day before joining an empty plot. */
export const plot = (kind: Plot, day: number): Part[] => {
  const ground: Part = {
    shapes: [...block(0, 0, -10, 60, 60, 4, "#7a4a4f"), ...block(0, 0, -6, 60, 60, 6, kind === "dark" || kind === "ahead" ? shade(C.grass, -0.35) : C.grass)],
  };
  if (kind === "park") return [ground, { shapes: [...tree(8, 12), ...tree(32, 8, 0, "#1f9e4b"), ...block(24, 38, 0, 22, 7, 4, C.wood)] }];
  if (kind === "empty") return [ground, { shapes: [...block(12, 30, 0, 3, 3, 12, C.wood), ...block(8, 30, 10, 12, 3, 8, "#d79a63")] }];
  if (kind === "ahead") {
    return [ground, { shapes: [...block(11, 9, 0, 36, 36, 4, "#56629e"), ...[[11, 9], [44, 9], [11, 42], [44, 42]].flatMap(([x, y]) => block(x, y, 4, 3, 3, 10, C.wood))] }];
  }
  const building = house(11, 9, { lit: kind === "lit", wall: WALLS[day % WALLS.length], floors: 2 + (day % 2), size: 36 });
  if (kind === "today") {
    // Waiting for its light: a building site with the lamp already on
    return [ground, { shapes: house(11, 9, { lit: false, wall: WALLS[day % WALLS.length], floors: 2 + (day % 2), size: 36 }) }, { motion: "glow", shapes: lamp(50, 50) }];
  }
  return [ground, { shapes: building }, ...(kind === "lit" ? [{ shapes: lamp(50, 50) }] : [])];
};

/* ---------- The lanes, each with something from it ---------- */

const plate = (x: number, inset: number): Shape[] => block(x, inset, inset, 7, 30 - inset * 2, 30 - inset * 2, C.coral);

export const laneArt = {
  /** A dumbbell */
  FITNESS: (): Part[] => [{ shapes: [...plate(0, 4), ...plate(7, 0), ...block(14, 12, 12, 20, 6, 6, "#c9d1f5"), ...plate(34, 0), ...plate(41, 4)] }],
  /** Books, and one of them open to the middle */
  LEARNING: (): Part[] => [
    {
      shapes: [
        ...block(0, 0, 0, 40, 30, 8, C.sky),
        panel("left", 30, 3, 2, 34, 4, C.white),
        ...block(3, 2, 8, 36, 27, 8, C.sun),
        panel("left", 29, 6, 10, 30, 4, C.white),
        ...block(0, 1, 16, 38, 28, 8, C.coral),
        panel("left", 29, 3, 18, 32, 4, C.white),
      ],
    },
  ],
  /** A laptop, with work on it */
  PRODUCTIVITY: (): Part[] => [
    {
      shapes: [
        ...block(0, 0, 0, 44, 30, 3, "#c9d1f5"),
        ...block(0, 0, 3, 44, 3, 30, "#8c98d6"),
        panel("left", 3, 3, 6, 38, 24, C.ink),
        ...[[24, 20], [19, 28], [14, 14], [9, 22]].map(([z, wide], i) => panel("left", 3, 7, z, wide, 2.5, [C.lime, C.sky, C.sun, C.lime][i])),
        tile(5, 8, 3, 34, 13, "#5b679f"),
      ],
    },
  ],
  /** Something that grows */
  GROWTH: (): Part[] => [
    { shapes: [...block(4, 4, 0, 24, 24, 17, "#ff9140"), ...block(2, 2, 17, 28, 28, 5, "#ff9140"), tile(5, 5, 22, 22, 22, C.wood)] },
    { motion: "sway", shapes: [...block(14, 14, 22, 4, 4, 14, C.green), ...block(2, 12, 30, 12, 8, 5, C.lime), ...block(18, 12, 34, 13, 8, 5, C.lime), ...block(12, 12, 41, 8, 8, 6, C.green)] },
  ],
  /** A warm cup */
  WELLNESS: (): Part[] => [
    { shapes: [...block(-4, -4, 0, 36, 36, 3, C.white), ...block(3, 3, 3, 22, 22, 20, "#8f6bff"), ...block(25, 11, 8, 6, 5, 10, "#8f6bff"), tile(6, 6, 23, 16, 16, C.wood)] },
    { motion: "flicker", shapes: [...block(9, 11, 30, 3, 3, 9, C.white), ...block(16, 13, 34, 3, 3, 9, C.white)] },
  ],
};

/* ---------- Rewards ---------- */

export const chest = (open: boolean, color = "#3d9bff"): Part[] => {
  const base: Shape[] = [
    ...block(0, 0, 0, 46, 32, 20, color),
    ...block(-1, -1, 0, 5, 34, 21, C.sun).slice(1),
    panel("left", 32, 4, 0, 5, 20, C.sun),
    panel("left", 32, 37, 0, 5, 20, C.sun),
  ];
  if (!open) {
    return [{ shapes: [...base.slice(0, 3), ...base.slice(5), ...block(-1, -1, 20, 48, 34, 11, color), panel("left", 33, 4, 20, 5, 11, C.sun), panel("left", 33, 37, 20, 5, 11, C.sun), panel("left", 33, 18, 14, 10, 11, C.sun), panel("left", 33, 21.5, 16, 3, 5, C.ink)] }];
  }
  return [
    { shapes: [...block(-1, -12, 20, 48, 10, 34, color), panel("left", -2, 4, 24, 38, 26, shade(color, -0.45))] },
    { shapes: [...base.slice(0, 3), ...base.slice(5), tile(3, 3, 20, 40, 26, shade(color, -0.6)), ...block(6, 6, 16, 34, 20, 8, C.sun), ...block(12, 9, 24, 10, 10, 6, "#ffe27a"), ...block(25, 13, 24, 9, 9, 5, C.lime)] },
  ];
};

/** The badge, as a thing to win. */
export const trophy = (won: boolean): Part[] => {
  const gold = won ? C.sun : "#5b679f";
  return [
    { shapes: [...block(4, 4, 0, 32, 32, 8, won ? C.green : "#3a4680"), ...block(10, 10, 8, 20, 20, 5, gold), ...block(16, 16, 13, 8, 8, 8, gold), ...block(-2, 16, 27, 7, 8, 14, gold), ...block(5, 5, 21, 30, 30, 24, gold), ...block(35, 16, 27, 7, 8, 14, gold)] },
    { motion: won ? "flicker" : undefined, shapes: won ? flame(14, 14, 45) : block(12, 12, 45, 16, 16, 2, "#3a4680") },
  ];
};

/** The way in. */
export const gate = (): Part[] => [
  { shapes: [...block(-8, 0, -6, 92, 34, 6, C.road), ...block(0, 8, 0, 14, 16, 62, C.coral)] },
  { motion: "glow", shapes: [panel("left", 16, 14, 0, 48, 62, C.lime), panel("left", 16, 20, 0, 36, 54, "#e6ffad"), panel("left", 16, 27, 0, 22, 44, C.white)] },
  { shapes: [...block(62, 8, 0, 14, 16, 62, C.coral), ...block(-4, 5, 62, 84, 22, 14, C.sun)] },
  { motion: "flicker", shapes: flame(32, 10, 76) },
];

/** A few of them on a dance floor of their own. */
export const crowd = (): Part[] => [
  ...danceFloor(0, 0, 4, 20),
  ...([[8, 10], [46, 8], [10, 48], [50, 50]] as const).map(([x, y], i): Part => ({ motion: i % 2 ? "jump" : "bob", delay: i * 0.17, shapes: person(x, y, CROWD[i], 3) })),
];
