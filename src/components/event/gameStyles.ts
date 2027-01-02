type Tone = "sun" | "lime" | "coral" | "white";

const tones: Record<Tone, string> = {
  sun: "[--face:var(--event-sun)] [--edge:#c98a00]",
  lime: "[--face:var(--event-lime)] [--edge:#6fa30f]",
  coral: "[--face:var(--event-coral)] [--edge:#b53a4c]",
  white: "[--face:#ffffff] [--edge:#9aa6d8]",
};
const sizes = { lg: "min-h-16 px-8 py-4 text-xl sm:text-2xl", md: "min-h-12 px-5 py-3 text-base", sm: "min-h-11 px-4 py-2 text-sm" };

export const gameButton = (tone: Tone = "sun", size: keyof typeof sizes = "md") => `game-button ${tones[tone]} ${sizes[size]}`;

/** For the focus ring and plain links on a bright zone. */
export const onBright = "[--ring-color:var(--event-night)]";

export const gameLink = "rounded py-1 font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current pointer-coarse:py-2";
