import { boundsOf, type Part } from "./art/blocks.ts";

// The picture people share: 1080 by 1920, the size of a phone story. Drawn on this device and never uploaded.

export const CARD = { width: 1080, height: 1920 };

export interface CardText {
  headline: string;
  eventName: string;
  /** "4–10 January" */
  dates: string;
  /** What the avatar is by now. */
  stage: string;
  numbers: { value: number | string; label: string }[];
  /** "In this town, everybody is {others} except me." Null leaves it out. */
  story: { others: string; me: string } | null;
  cheer: string;
  name: string | null;
}

const GAME = "'Bungee', 'Inter Variable', system-ui, sans-serif";
const TEXT = "'Inter Variable', system-ui, sans-serif";
const MARGIN = 80;
const WIDTH = CARD.width - 2 * MARGIN;
const COLORS = { night: "#10194a", dusk: "#1f2c70", sun: "#ffc928", edge: "#a85d00", lime: "#b9f23d", sky: "#5cc8ff", coral: "#ff6b6f", white: "#ffffff" };

/** The card as one text, for people who can't see it. */
export const cardAlt = ({ headline, eventName, dates, stage, numbers, story, cheer, name }: CardText): string =>
  [
    `${headline} ${eventName} on SquadUp, ${dates}.`,
    `My avatar: ${stage}.`,
    numbers.map(({ value, label }) => `${value} ${label}`).join(", ") + ".",
    story && `In this town, everybody is ${story.others} except me. ${story.me}`,
    cheer,
    name && `By ${name}.`,
  ]
    .filter(Boolean)
    .join(" ");

/** The words in lines that fit. One very long word gets a line of its own. */
const wrap = (ctx: CanvasRenderingContext2D, text: string): string[] => {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && ctx.measureText(longer).width <= WIDTH) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
};

const write = (ctx: CanvasRenderingContext2D, text: string, y: number, size: number, font: string, color: string): number => {
  ctx.font = font.replace("SIZE", `${size}px`);
  ctx.fillStyle = color;
  const lines = wrap(ctx, text);
  lines.forEach((line, i) => ctx.fillText(line, MARGIN, y + i * size * 1.25, WIDTH)); // squeezed rather than cut off
  return y + lines.length * size * 1.25;
};

/** Letters cut out of a block, as large as fits in three lines. */
const writeTitle = (ctx: CanvasRenderingContext2D, text: string, y: number): number => {
  const words = text.toUpperCase();
  let size = 150;
  let lines: string[] = [];
  for (; size > 70; size -= 6) {
    ctx.font = `${size}px ${GAME}`;
    lines = wrap(ctx, words);
    if (lines.length <= 3 && lines.every((line) => ctx.measureText(line).width <= WIDTH)) break;
  }
  lines.forEach((line, i) => {
    const top = y + i * size * 1.06;
    ctx.fillStyle = COLORS.edge;
    for (let depth = size * 0.1; depth > 0; depth -= 2) ctx.fillText(line, MARGIN, top + depth, WIDTH);
    ctx.fillStyle = COLORS.sun;
    ctx.fillText(line, MARGIN, top, WIDTH);
  });
  return y + lines.length * size * 1.06 + size * 0.12;
};

const drawParts = (ctx: CanvasRenderingContext2D, parts: Part[], x: number, y: number, width: number, height: number) => {
  const [left, top, wide, tall] = boundsOf(parts, 0);
  const scale = Math.min(width / wide, height / tall);
  ctx.save();
  ctx.translate(x + (width - wide * scale) / 2, y + (height - tall * scale) / 2);
  ctx.scale(scale, scale);
  ctx.translate(-left, -top);
  ctx.lineWidth = 0.4;
  for (const { points, fill } of parts.flatMap(({ shapes }) => shapes)) {
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.strokeStyle = fill;
    ctx.fill();
    ctx.stroke(); // closes the gaps between faces
  }
  ctx.restore();
};

const drawBadge = (ctx: CanvasRenderingContext2D, path: string) => {
  ctx.save();
  ctx.translate(CARD.width - MARGIN - 62, 62 + 62);
  ctx.fillStyle = COLORS.sun;
  ctx.fillRect(-62, -62, 124, 124);
  ctx.scale(3.9, 3.9);
  ctx.translate(-12, -11.5);
  ctx.fillStyle = COLORS.night;
  ctx.fill(new Path2D(path));
  ctx.restore();
};

const fontsReady = () =>
  Promise.all([`60px ${GAME}`, `800 60px ${TEXT}`].map((font) => document.fonts.load(font).catch(() => []))); // the system's will do

export const drawCard = async (canvas: HTMLCanvasElement, text: CardText, { world, badge }: { world: Part[]; badge: string | null }): Promise<void> => {
  await fontsReady();
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas");
  canvas.width = CARD.width;
  canvas.height = CARD.height;
  ctx.textBaseline = "top";

  ctx.fillStyle = COLORS.night;
  ctx.fillRect(0, 0, CARD.width, CARD.height);
  ctx.fillStyle = COLORS.sky;
  for (const [x, y, size] of [[960, 330, 12], [60, 520, 10], [1010, 640, 14], [40, 760, 14], [700, 250, 8], [990, 1180, 10], [70, 1160, 10]]) ctx.fillRect(x, y, size, size);

  ctx.font = `800 54px ${TEXT}`;
  ctx.fillStyle = COLORS.white;
  ctx.fillText("Squad", MARGIN, 84);
  const squad = ctx.measureText("Squad").width;
  ctx.fillStyle = COLORS.lime;
  ctx.fillText("Up", MARGIN + squad, 84);
  if (badge) drawBadge(ctx, badge);

  let y = writeTitle(ctx, text.headline, 236);
  y = write(ctx, `${text.eventName} · ${text.dates}`, y + 18, 42, `700 SIZE ${TEXT}`, COLORS.white);
  y = write(ctx, text.stage.toUpperCase(), y + 14, 54, `SIZE ${GAME}`, COLORS.lime);

  // From the bottom up: the cheer, the story, the numbers. The town takes what is left.
  ctx.font = `44px ${GAME}`;
  ctx.fillStyle = COLORS.sun;
  ctx.fillText(text.cheer, MARGIN, CARD.height - 128);
  if (text.name) {
    ctx.textAlign = "right";
    ctx.font = `800 42px ${TEXT}`;
    ctx.fillStyle = COLORS.white;
    ctx.fillText(text.name, CARD.width - MARGIN, CARD.height - 126, 340);
    ctx.textAlign = "left";
  }
  let bottom = CARD.height - 170;
  if (text.story) {
    const size = 46;
    ctx.font = `800 ${size}px ${TEXT}`;
    const first = `In this town, everybody is ${text.story.others} except me.`;
    const height = (wrap(ctx, first).length + wrap(ctx, text.story.me).length) * size * 1.25;
    bottom -= height + 20;
    const next = write(ctx, first, bottom, size, `600 SIZE ${TEXT}`, COLORS.sky);
    write(ctx, text.story.me, next, size, `800 SIZE ${TEXT}`, COLORS.white);
  }
  const gap = 24;
  const wide = (WIDTH - gap * (text.numbers.length - 1)) / text.numbers.length;
  bottom -= 224;
  text.numbers.forEach(({ value, label }, i) => {
    const x = MARGIN + i * (wide + gap);
    ctx.fillStyle = [COLORS.lime, COLORS.sky, COLORS.coral][i % 3];
    ctx.fillRect(x, bottom, wide, 176);
    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.night;
    ctx.font = `84px ${GAME}`;
    ctx.fillText(String(value), x + wide / 2, bottom + 24, wide - 20);
    ctx.font = `800 34px ${TEXT}`;
    ctx.fillText(label, x + wide / 2, bottom + 122, wide - 20);
    ctx.textAlign = "left";
  });

  drawParts(ctx, world, 30, y + 10, CARD.width - 60, bottom - y - 40);
};

export const toPng = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture"))), "image/png"));
