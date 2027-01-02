import { block, panel, shade, tile, type Part, type Shape } from "./blocks.ts";
import { COLORS as C, flame, tree } from "./huss.ts";
import type { AvatarItem, AvatarLook } from "../../../types/event.ts";

// Everyone's own character. What an item takes is up to the backend (AvatarItem); this is what it looks like.
// It faces down to the left: x runs along the shoulders and y towards the front.

const SKINS: Record<string, string> = { SKIN_1: "#f3c9a5", SKIN_2: "#dba47c", SKIN_3: "#b97a4f", SKIN_4: "#935a36", SKIN_5: "#6d4027", SKIN_6: "#4a2b1b" };
const HAIR: Record<string, string> = { COLOR_BLACK: "#241a33", COLOR_BROWN: "#5d3420", COLOR_COPPER: "#b8481f", COLOR_BLOND: "#f2c14e", COLOR_PINK: "#ff6fb5", COLOR_BLUE: "#3f7dff" };
const TEES: Record<string, string> = { TEE_GREEN: C.green, TEE_CORAL: C.coral, TEE_SKY: C.sky };
const PURPLE = "#8f6bff";
const STEEL = "#1c2450";

interface Clothes {
  body: string;
  sleeve: string;
  /** What the female look wears over the leggings, if anything. */
  skirt?: string;
  /** Short sleeves show the arm. */
  short?: boolean;
  legs: string;
  details: Shape[];
  /** Over the shoulders, on top of everything else the body has. */
  shoulders?: Shape[];
}

const FRONT = 20; // where the chest is
const chest = (x: number, z: number, w: number, h: number, color: string) => panel("left", FRONT, x, z, w, h, color);
const side = (y: number, z: number, w: number, h: number, color: string) => panel("right", 28, y, z, w, h, color);

const clothes = (outfit: AvatarItem | undefined): Clothes => {
  switch (outfit) {
    case "HOODIE":
      return {
        body: PURPLE, sleeve: PURPLE, legs: "#2c3570", skirt: shade(PURPLE, -0.35),
        details: [chest(11, 20, 14, 7, shade(PURPLE, -0.25)), chest(14, 31, 1.5, 7, C.white), chest(20, 31, 1.5, 7, C.white)],
        shoulders: block(8, 3, 36, 20, 6, 6, shade(PURPLE, -0.15)),
      };
    case "VARSITY":
      return {
        body: C.coral, sleeve: C.white, legs: "#2c3570", skirt: C.white,
        details: [chest(8, 18, 20, 3, C.white), side(6, 18, 14, 3, shade(C.white, -0.15)), chest(17.2, 21, 1.6, 17, C.white), chest(21, 29, 2, 6, C.sun), chest(25, 29, 2, 6, C.sun), chest(21, 31, 6, 2, C.sun)],
      };
    case "NIGHT_SUIT":
      return {
        body: STEEL, sleeve: STEEL, legs: STEEL,
        details: [chest(8, 33, 20, 2, C.lime), chest(17, 18, 2, 15, C.lime), chest(10, 24, 5, 5, shade(C.lime, -0.45)), side(6, 33, 14, 2, shade(C.lime, -0.2)), side(6, 18, 14, 2, shade(C.lime, -0.2))],
      };
    case "LEGEND_ARMOUR":
      return {
        body: C.sun, sleeve: C.white, legs: C.white, skirt: C.white,
        details: [chest(8, 18, 20, 4, "#ff7a1a"), side(6, 18, 14, 4, shade("#ff7a1a", -0.2)), chest(13, 25, 10, 10, C.white), chest(15, 26, 6, 6, "#ff7a1a"), chest(16.5, 27, 3, 7, C.sun)],
        shoulders: [...block(-1, 5, 34, 9, 16, 6, C.sun), ...block(27, 5, 34, 9, 16, 6, C.sun)],
      };
    default:
      return { body: TEES[outfit ?? "TEE_GREEN"] ?? C.green, sleeve: TEES[outfit ?? "TEE_GREEN"] ?? C.green, short: true, legs: "#3350b8", skirt: "#5c7cf0", details: [] };
  }
};

const shoe = (x: number, item: AvatarItem | undefined): Shape[] => {
  const pair = (color: string, sole: string, tall: number) => [...block(x, 7, 0, 9, 14, 2.5, sole), ...block(x, 7, 2.5, 9, 14, 3.5, color), ...(tall ? block(x, 7, 6, 9, 10, tall, color) : [])];
  switch (item) {
    case "SNEAKERS":
      return [...pair(C.white, "#c9d2ff", 0), panel("left", 21, x + 2, 3.5, 5, 1.5, C.sky)];
    case "HIGH_TOPS":
      return [...pair(C.coral, C.white, 5), panel("left", 17, x + 2, 7, 5, 1.5, C.white)];
    case "RUNNERS":
      return [...pair(C.lime, C.night, 0), panel("left", 21, x + 2, 3.5, 5, 1.5, C.night)];
    case "GOLD_BOOTS":
      return [...pair(C.sun, "#ff7a1a", 8), panel("left", 17, x + 1, 9, 7, 2, "#ff7a1a")];
    default:
      return pair("#4a5690", "#303a72", 0);
  }
};

const arm = (x: number, up: boolean, { sleeve, short }: Clothes, skin: string, w = 7): Shape[] => {
  const cloth = short ? 7 : 14;
  return up
    ? [...block(x, 9, 31, w, 8, cloth, sleeve), ...block(x, 9, 31 + cloth, w, 8, 20 - cloth, skin)]
    : [...block(x, 9, 18, w, 8, 20 - cloth, skin), ...block(x, 9, 38 - cloth, w, 8, cloth, sleeve)];
};

/** Flares out in two steps, over the legs. */
const skirt = (color: string): Shape[] => [...block(6, 5, 12, 24, 16, 3, shade(color, -0.12)), ...block(7, 5.5, 15, 22, 15, 4, color)];

/** Bent, with the fist up. */
const flexed = (x: number, { sleeve, short }: Clothes, skin: string): Shape[] => [
  ...block(x, 9, 30, 12, 8, 7, sleeve),
  ...block(x + 6, 9, 37, 6, 8, short ? 0.1 : 4, sleeve),
  ...block(x + 6, 9, short ? 37 : 41, 6, 8, short ? 12 : 8, skin),
];

const HEAD = { x: 7, y: 3, z: 38, w: 22, d: 19, h: 18 };
const face = (x: number, z: number, w: number, h: number, color: string) => panel("left", HEAD.y + HEAD.d, HEAD.x + x, HEAD.z + z, w, h, color);
const temple = (y: number, z: number, w: number, h: number, color: string) => panel("right", HEAD.x + HEAD.w, HEAD.y + y, HEAD.z + z, w, h, color);

/** Behind the head, and then on it. */
const hair = (style: AvatarItem | undefined, color: string, covered: boolean): { back: Shape[]; top: Shape[] } => {
  const { x, y, z, w, d, h } = HEAD;
  const cap = covered ? [] : block(x - 1, y - 1, z + h - 1, w + 2, d + 1, 5, color);
  const fringe = [face(0, h - 4, w, 4, color), temple(0, h - 6, d, 6, shade(color, -0.25))];
  switch (style) {
    case "HAIR_AFRO":
      return { back: block(x - 4, y - 5, z + 5, w + 8, 10, covered ? h - 6 : h + 3, color), top: covered ? [temple(0, 4, 9, 14, shade(color, -0.25)), ...fringe] : [...block(x - 4, y - 4, z + h - 3, w + 8, d + 5, 13, color), temple(0, 5, 9, 10, shade(color, -0.25))] };
    case "HAIR_BUN":
      return { back: [], top: [...fringe, ...cap, ...(covered ? [] : block(x + 6, y + 2, z + h + 4, 10, 10, 8, color))] };
    case "HAIR_LONG":
      return { back: block(x - 2, y - 4, z - 12, w + 4, 7, h + 14, color), top: [temple(0, -2, 8, h, shade(color, -0.25)), ...fringe, ...cap] };
    case "HAIR_LOCS":
      return {
        back: [0, 1, 2, 3].flatMap((i) => block(x - 1 + i * 6, y - 3, z - 6 - (i % 2) * 3, 4.5, 4, h + 8, color)),
        top: [...[0, 1, 2].map((i) => temple(1 + i * 4, -3 + (i % 2) * 3, 2.8, h, shade(color, -0.25))), ...fringe, ...cap],
      };
    case "HAIR_PONYTAIL":
      return {
        back: [...block(x + w - 3, y - 7, z - 10, 8, 8, 24, color), ...block(x + w - 3.5, y - 7.5, z + 14, 9, 9, 2.5, C.sun)],
        top: [...fringe, ...cap],
      };
    case "HAIR_BRAIDS": {
      // In front of the shoulders, so that they're seen with every outfit.
      const braid = (at: number, front: number) => [0, 1, 2, 3].flatMap((i) => block(at, front, z - 14 + i * 7, 5, 5, 6.5, i === 0 ? C.coral : shade(color, i % 2 ? 0.12 : 0)));
      return { back: block(x - 2, y - 2, z - 2, w + 4, 6, h + 3, color), top: [...braid(x - 4, y + d - 2), ...fringe, ...cap, ...braid(x + w, y + 3)] };
    }
    case "HAIR_PUFFS": {
      const puff = (at: number) => [...block(at, y + 4, z + h - (covered ? 12 : 3), 12, 12, 12, color), ...(covered ? [] : block(at + 1.5, y + 5.5, z + h + 9, 9, 9, 3, color))];
      return { back: puff(x - 7), top: [...fringe, ...cap, ...puff(x + w - 5)] };
    }
    case "HAIR_SCARF":
      return {
        back: block(x - 2, y - 3, z - 5, w + 4, 8, h + 6, color),
        top: [...block(x + w - 1, y - 2, z - 4, 3, d + 1, h + 4, color), face(0, h - 4, w, 4, color), face(0, -2, 2.5, h, color), face(w - 2.5, -2, 2.5, h, color), face(0, -4, w, 4.5, color), ...cap],
      };
    default:
      return { back: [], top: [...fringe, ...cap] };
  }
};

const hat = (item: AvatarItem | undefined): Part[] => {
  const { x, y, z, w, d, h } = HEAD;
  const top = z + h;
  switch (item) {
    case "CAP":
      return [{ shapes: [...block(x - 1, y - 1, top - 3, w + 2, d + 2, 8, C.coral), ...block(x + 1, y + d, top - 3, w - 2, 9, 2, shade(C.coral, -0.15)), panel("left", y + d + 1, x + 7, top + 0.5, 8, 4, C.white)] }];
    case "HEADBAND":
      return [{ shapes: [face(-0.2, h - 7, w + 0.4, 4, C.sun), temple(-0.2, h - 7, d + 0.4, 4, shade(C.sun, -0.2)), face(8, h - 7, 6, 4, C.coral)] }];
    case "FLAME_CROWN":
      return [
        { shapes: [...block(x - 1, y - 1, top, w + 2, d + 2, 5, C.sun), face(9, h + 1, 4, 3, C.coral), ...[[0, 0], [w - 4, 0], [0, d - 4], [w - 4, d - 4]].flatMap(([a, b]) => block(x + a, y + b, top + 5, 4, 4, 5, C.sun))] },
        { motion: "flicker", shapes: flame(x + 5, y + 4, top + 5) },
      ];
    default:
      return [];
  }
};

const glasses = (item: AvatarItem | undefined): Shape[] => {
  if (item === "SHADES") return [face(1.5, 7, 8.5, 5.5, C.night), face(12, 7, 8.5, 5.5, C.night), face(0, 11.8, 22, 1.8, C.white), face(3, 9.4, 2.5, 1.4, C.sky), face(13.5, 9.4, 2.5, 1.4, C.sky), temple(3, 11.8, 16, 1.8, shade(C.white, -0.15))];
  if (item !== "ROUND_GLASSES") return [];
  const ring = (x: number) => [face(x, 12.2, 8, 1.3, C.sun), face(x, 5, 8, 1.3, C.sun), face(x, 5, 1.3, 8.5, C.sun), face(x + 6.7, 5, 1.3, 8.5, C.sun)];
  return [...ring(2), ...ring(12), face(10, 9.5, 2, 1.3, C.sun), temple(4, 10, 15, 1.3, shade(C.sun, -0.2))];
};

/** What is worn on the back is drawn first, and the rest of it over the body. */
const extra = (item: AvatarItem | undefined): { back: Shape[]; front: Shape[]; head: Shape[] } => {
  const { x, y, z, w, h } = HEAD;
  switch (item) {
    case "BACKPACK":
      return { back: [...block(7, -6, 19, 22, 11, 20, "#ff9140"), ...block(10, -8, 21, 16, 3, 9, C.sun)], front: [chest(10, 24, 3, 14, "#ff9140"), chest(23, 24, 3, 14, "#ff9140")], head: [] };
    case "HEADPHONES":
      return { back: [], front: [], head: [...block(x - 1, y + 7, z + h + 3, w + 3, 4, 3, C.lime), ...block(x + w, y + 4, z + 4, 4, 10, 11, C.lime), ...block(x + w + 1, y + 7, z + h - 3, 2.5, 4, 7, C.lime), panel("right", x + w + 4, y + 6, z + 6.5, 6, 6, C.night)] };
    case "MEDAL":
      return { back: [], front: [chest(12, 32, 2.5, 6, C.sky), chest(22, 32, 2.5, 6, C.sky), chest(14, 29, 8, 4, C.sky), ...block(14.5, 20, 23, 7, 1.5, 7, C.sun), panel("left", 21.5, 16.5, 25, 3, 3, C.white)], head: [] };
    case "CAPE":
      return { back: [...block(3, 0, 5, 30, 5, 33, C.coral), panel("right", 33, 0, 5, 5, 3, C.sun)], front: [chest(8, 35, 20, 3, C.coral), chest(16, 34, 4, 4, C.sun)], head: [] };
    default:
      return { back: [], front: [], head: [] };
  }
};

const aura = (item: AvatarItem | undefined): { back: Part[]; front: Part[] } => {
  switch (item) {
    case "GLOW":
      return { back: [{ motion: "glow", shapes: [tile(-12, -10, 0.2, 60, 50, C.lime), tile(-7, -5, 0.3, 50, 40, "#e6ffad")] }], front: [] };
    case "FLAMES":
      return {
        back: [
          { shapes: [tile(-13, -11, 0.2, 62, 52, "#ff7a1a"), tile(-8, -6, 0.3, 52, 42, C.sun)] },
          ...[[-14, 0], [0, -14], [20, -15], [-12, 22]].map(([x, y], i): Part => ({ motion: "flicker", delay: i * 0.2, shapes: flame(x, y, 0, 0.9) })),
        ],
        front: [[40, 0], [41, 22], [16, 34]].map(([x, y], i): Part => ({ motion: "flicker", delay: i * 0.25, shapes: flame(x, y, 0, 0.8) })),
      };
    case "STARDUST":
      return {
        back: [[-16, 0, 24], [-8, -12, 52], [14, -18, 66], [-18, 16, 46]].map(([x, y, z], i): Part => ({ motion: "glow", delay: i * 0.4, shapes: block(x, y, z, 4, 4, 4, [C.sun, C.sky, C.pink, C.lime][i]) })),
        front: [[44, 8, 20], [42, -4, 50], [30, 34, 12], [46, 20, 38]].map(([x, y, z], i): Part => ({ motion: "glow", delay: i * 0.5, shapes: block(x, y, z, 4, 4, 4, [C.lime, C.pink, C.sun, C.sky][i]) })),
      };
    default:
      return { back: [], front: [] };
  }
};

export type AvatarMood = "ready" | "cheering" | "resting";

/** The character on its own, for the ranking and the reveals. */
export const avatar = (look: AvatarLook, mood: AvatarMood = "ready"): Part[] => {
  const skin = SKINS[look.SKIN ?? "SKIN_3"] ?? SKINS.SKIN_3;
  const wears = clothes(look.OUTFIT);
  const female = look.BODY === "BODY_FEMALE";
  const wide = female ? 5.5 : 7; // the arms
  const covered = look.HAT === "CAP";
  const locks = hair(look.HAIR, HAIR[look.HAIR_COLOR ?? "COLOR_BLACK"] ?? HAIR.COLOR_BLACK, covered);
  const back = extra(look.EXTRA);
  const around = aura(look.AURA);
  const cheering = mood === "cheering" || look.POSE === "CELEBRATE";
  const flexing = !cheering && look.POSE === "FLEX";
  const suit = look.OUTFIT === "NIGHT_SUIT" ? C.lime : look.OUTFIT === "LEGEND_ARMOUR" ? C.sun : null;
  const eyes =
    mood === "resting"
      ? [face(4, 9, 5, 1.6, C.ink), face(13, 9, 5, 1.6, C.ink)]
      : [face(4, 7, 4.5, 6, C.white), face(13.5, 7, 4.5, 6, C.white), face(5.5, 7.5, 2.8, 4.5, C.ink), face(15, 7.5, 2.8, 4.5, C.ink)];
  const lashes = female && mood !== "resting" ? [face(3, 12.6, 6, 1.5, C.ink), face(2, 11.4, 1.6, 2.2, C.ink), face(13, 12.6, 6, 1.5, C.ink), face(18.5, 11.4, 1.6, 2.2, C.ink)] : [];
  const lips = female && !cheering ? [face(8.3, 2.2, 6, 2.2, "#d8416f"), face(8.3, 3.1, 6, 0.5, shade("#d8416f", -0.35))] : null;
  const mouth = lips ?? (cheering ? [face(7, 1.8, 8, 4, C.ink), face(8, 1.8, 6, 1.6, C.coral)] : [face(8, 2.6, 6.5, 1.5, shade(skin, -0.55))]);
  const motion = cheering ? "jump" : "bob";
  return [
    ...around.back,
    { motion: cheering ? "jump" : undefined, shapes: [...shoe(8, look.SHOES), ...block(9, 8, 6, 7, 9, 12, wears.legs), ...shoe(19, look.SHOES), ...block(20, 8, 6, 7, 9, 12, wears.legs), ...(suit ? [panel("left", 17, 12, 6, 1.5, 12, suit), panel("left", 17, 23, 6, 1.5, 12, suit)] : [])] },
    {
      motion,
      shapes: [
        ...back.back,
        ...locks.back,
        ...(female && wears.skirt ? skirt(wears.skirt) : []),
        ...(cheering ? arm(3 - wide, true, wears, skin, wide) : arm(8 - wide, false, wears, skin, wide)),
        ...block(8, 6, 18, 20, 14, 20, wears.body),
        ...wears.details,
        ...back.front,
        ...(wears.shoulders ?? []),
        ...block(HEAD.x, HEAD.y, HEAD.z, HEAD.w, HEAD.d, HEAD.h, skin),
        ...eyes,
        ...lashes,
        ...mouth,
        face(1.5, 4, 3, 2, shade(C.coral, 0.25)),
        face(17.5, 4, 3, 2, shade(C.coral, 0.25)),
        ...locks.top,
        ...(female ? [temple(10, 1, 2.6, 2.6, C.sun)] : []),
        ...glasses(look.GLASSES),
      ],
    },
    ...hat(look.HAT).map((part): Part => ({ ...part, motion: part.motion ?? motion })),
    { motion, shapes: [...back.head, ...(flexing ? flexed(28, wears, skin) : arm(cheering ? 31 : 28, cheering, wears, skin, wide))] },
    ...around.front,
  ];
};

/** Everyone stands on a square of this size. */
const AT = -22;
const WIDE = 80;
const EDGE = AT + WIDE;
const floor = (z: number, h: number, color: string): Shape[] => block(AT, AT, z, WIDE, WIDE, h, color);

const street = (): Part[] => [
  { shapes: [...floor(-10, 10, "#56629e"), tile(AT, 36, 0.1, WIDE, 22, "#3a4680"), ...[0, 1, 2].map((i) => tile(-17 + i * 27, 46, 0.2, 14, 2, "#8c98d6"))] },
  { shapes: [...block(-17, 16, 0, 3, 3, 44, "#3a4680"), ...block(-20, 13, 44, 9, 9, 7, "#ffe27a"), ...block(38, -18, 0, 13, 12, 15, C.coral), ...block(36, -20, 15, 17, 16, 3, shade(C.coral, -0.2))] },
];

const backdrops: Partial<Record<AvatarItem, () => Part[]>> = {
  PARK: () => [
    { shapes: [...floor(-10, 5, "#7a4a4f"), ...floor(-5, 5, C.grass), tile(AT, 40, 0.1, WIDE, 13, "#d9b98a")] },
    { shapes: [...tree(42, -19, 0, "#1f9e4b"), ...tree(-19, 20), ...block(8, -19, 7, 26, 3, 9, C.wood), ...block(8, -17, 0, 26, 8, 7, C.wood)] },
  ],
  ROOFTOP: () => [
    { shapes: [[-48, -24, 46, PURPLE], [-24, -50, 70, C.sky], [20, -50, 44, C.coral]].flatMap(([x, y, h, color]) => tower(x as number, y as number, h as number, color as string)) },
    { shapes: [...floor(-22, 22, "#2c3570"), ...[0, 1, 2, 3].flatMap((i) => [panel("left", EDGE, AT + 6 + i * 19, -15, 11, 10, i % 2 ? "#ffe27a" : STEEL), panel("right", EDGE, AT + 6 + i * 19, -15, 11, 10, i % 3 ? STEEL : "#e0c25f")]), ...block(AT, AT, 0, WIDE, 4, 6, "#4a5690"), ...block(AT, AT, 0, 4, WIDE, 6, "#4a5690")] },
  ],
  MAIN_STAGE: () => [
    { shapes: [...floor(-12, 12, STEEL), ...[0, 1, 2, 3, 4].flatMap((i) => [panel("left", EDGE, AT + 4 + i * 16, -9, 8, 5, C.sun), panel("right", EDGE, AT + 4 + i * 16, -9, 8, 5, shade(C.sun, -0.2))])] },
    ...[0, 1, 2].map((g): Part => ({ motion: "glow", delay: g * 0.5, shapes: Array.from({ length: 25 }, (_, n) => n).filter((n) => n % 3 === g).map((n) => tile(AT + 1 + (n % 5) * 16, AT + 1 + Math.floor(n / 5) * 16, 0.1, 14, 14, [C.pink, C.sky, C.sun, C.lime, PURPLE][(n * 2 + Math.floor(n / 5)) % 5])) })),
    { shapes: [...speaker(-21, 2), ...speaker(38, -21)] },
  ],
};

function tower(x: number, y: number, h: number, color: string): Shape[] {
  const wall = shade(color, -0.45);
  const shapes = block(x, y, -30, 26, 26, h + 30, wall);
  for (let z = 6; z < h - 8; z += 13) for (let i = 0; i < 2; i++) shapes.push(panel("left", y + 26, x + 4 + i * 11, z, 7, 7, (z + i) % 3 ? "#ffe27a" : STEEL), panel("right", x + 26, y + 4 + i * 11, z, 7, 7, (z + i) % 2 ? "#d9bb5c" : STEEL));
  return shapes;
}

function speaker(x: number, y: number): Shape[] {
  return [...block(x, y, 0, 20, 16, 44, "#2c3570"), panel("left", y + 16, x + 4, 5, 12, 14, C.sky), panel("left", y + 16, x + 7, 9, 6, 6, C.white), panel("left", y + 16, x + 4, 25, 12, 14, C.pink), panel("left", y + 16, x + 7, 29, 6, 6, C.white)];
}

/** The character in its place, for the big screens. */
export const avatarScene = (look: AvatarLook, mood?: AvatarMood): Part[] => [...((look.BACKDROP && backdrops[look.BACKDROP]) ?? street)(), ...avatar(look, mood)];

/** What each stage looks like by itself, for people who don't have an avatar yet. */
export const STAGE_LOOKS: AvatarLook[] = [
  { OUTFIT: "TEE_GREEN" },
  { OUTFIT: "HOODIE", SHOES: "SNEAKERS", GLASSES: "ROUND_GLASSES", BACKDROP: "PARK" },
  { OUTFIT: "VARSITY", SHOES: "HIGH_TOPS", HAT: "CAP", GLASSES: "ROUND_GLASSES", POSE: "FLEX", BACKDROP: "PARK" },
  { OUTFIT: "NIGHT_SUIT", SHOES: "HIGH_TOPS", HAT: "CAP", GLASSES: "SHADES", EXTRA: "HEADPHONES", POSE: "FLEX", BACKDROP: "ROOFTOP", AURA: "GLOW" },
  { OUTFIT: "LEGEND_ARMOUR", SHOES: "GOLD_BOOTS", HAT: "FLAME_CROWN", GLASSES: "SHADES", EXTRA: "CAPE", POSE: "CELEBRATE", BACKDROP: "MAIN_STAGE", AURA: "FLAMES" },
];

/** The picture size of a scene. Towers may reach over it. */
export const SCENE_SIZE: Part[] = [{ shapes: [...floor(-22, 22, C.night), ...block(7, 3, 0, 22, 19, 72, C.night)] }];

/** The same picture size for everyone, so that they line up. Crowns, raised arms and auras reach over it. */
export const AVATAR_SIZE: Part[] = avatar({ HAT: "CAP" });
