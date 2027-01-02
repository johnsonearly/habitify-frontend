import { Flame, type LucideIcon } from "lucide-react";

import type { Part } from "./art/blocks";
import type { AvatarItem, AvatarSlot, Lane } from "../../types";
import { chest, crowd, gate, laneArt, mascot, plot, town, trophy, type Mood, type Plot } from "./art/huss";

/** "In this town, everybody is {others} except me. {me}" */
export interface Story {
  id: string;
  label: string;
  others: string;
  me: string;
}

/** How an event looks and sounds. What it asks, and until when, comes from the backend (application.properties). */
export interface EventTheme {
  /** Sets its colours, see index.css. */
  className: string;
  icon: LucideIcon;
  /** The same badge for the card, drawn on a 24 by 24 grid. */
  badge: string;
  art: {
    /** The whole world, for the big screens. The host is in it, unless they stand next to it. */
    world: (withHost?: boolean) => Part[];
    worldAlt: string;
    mascot: (mood: Mood) => Part[];
    crowd: () => Part[];
    gate: () => Part[];
    plot: (kind: Plot, day: number) => Part[];
    chest: (open: boolean) => Part[];
    trophy: (won: boolean) => Part[];
    lane: Record<Lane, () => Part[]>;
  };
  /** Who shows people around. The same character everywhere: on the about page, while planning, and when there's news. */
  host: {
    name: string;
    /** On the about page, one tap at a time. */
    welcome: [string, ...string[]];
    /** What they say when someone picks a lane. */
    lanes: Record<Lane, string>;
  };
  /** The avatar's stages, from the first. */
  stages: { name: string; text: string }[];
  lanes: Record<Lane, { name: string; text: string }>;
  cheer: string;
  live: string;
  soon: string;
  /** While people can join and it hasn't started. */
  doorsOpen: string;
  intro: string;
  /** What it is about, for someone who has never heard of it. */
  story: { title: string; lines: string[] };
  /** What the mascot says at the top, before and after today's first check-in. */
  greetings: string[];
  doneForToday: string[];
  restDay: { title: string; text: string };
  map: { title: string; text: string };
  /** After a check-in on the dashboard. The first is for the first one. */
  reactions: [string, ...string[]];
  questDone: string[];
  finish: { title: string; text: string };
  over: { title: string; text: string };
  stories: [Story, ...Story[]];
}

/** By the theme the backend gives an event. An event with a look this version doesn't know isn't shown. */
const THEMES: Record<string, EventTheme> = {
  huss: {
    className: "event-huss",
    icon: Flame,
    badge: "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4",
    art: {
      world: town,
      worldAlt: "Huss Town at night, built from blocks. Everyone is out on the dance floor. In the tallest house one window is lit, and someone is at their desk.",
      mascot: (mood) => mascot(0, 0, mood),
      crowd,
      gate,
      plot,
      chest,
      trophy,
      lane: laneArt,
    },
    host: {
      name: "Huss",
      welcome: [
        "Yo! You made it.",
        "In this world, everyone is playing. What are you building?",
        "Your character is waiting. Let's give it a reason to level up.",
        "One habit. One mission. Let's go.",
      ],
      lanes: {
        FITNESS: "Oh, we're sweating. I like it.",
        LEARNING: "Big brain lane. Respect.",
        PRODUCTIVITY: "Time to get things done.",
        GROWTH: "Building you. Good pick.",
        WELLNESS: "Calm is a superpower.",
      },
    },
    cheer: "HUSS! HUSS! HUSS!",
    live: "The game is on.",
    soon: "The game is coming.",
    doorsOpen: "The gates are open.",
    intro: "Everybody's outside. You're building something. Show up for your habits, clear your quests, and watch your character grow with you.",
    story: {
      title: "In this town, we show up.",
      lines: ["Everybody's outside.", "Some are dancing. Some are working on something.", "Nobody here is perfect. They just keep coming back."],
    },
    stages: [
      { name: "Rookie", text: "Fresh in town." },
      { name: "Getting started", text: "New hoodie, new routine." },
      { name: "Grinder", text: "People know the jacket by now." },
      { name: "Locked in", text: "Headphones on. Nothing gets in the way." },
      { name: "Legend", text: "The town turns up to watch." },
    ],
    lanes: {
      FITNESS: { name: "Fitness & health", text: "Training, moving, eating well" },
      LEARNING: { name: "Learning & education", text: "Studying, reading, making things" },
      PRODUCTIVITY: { name: "Productivity", text: "Work, projects, money" },
      GROWTH: { name: "Personal development", text: "Who you are becoming" },
      WELLNESS: { name: "Wellness", text: "Rest, calm, a clear head" },
    },
    greetings: ["Your quests are waiting. Let's go!", "One habit. That's how the day starts.", "Don't let the flame go out."],
    doneForToday: ["You showed up. That counts.", "That's today in the bag. HUSS!", "You're built different."],
    restDay: { title: "Rest day.", text: "Nothing is planned for today, so there's nothing to lose. Even the dancers sit down sometimes." },
    map: { title: "Light up the town", text: "Every day you show up, a house gets its lights back." },
    reactions: ["HUSS! And you're off.", "HUSS! Another one secured.", "You showed up. That counts.", "You're built different.", "The work is adding up."],
    questDone: ["You showed up. That counts.", "You're built different.", "In this town, we show up.", "Somebody tell the DJ.", "HUSS! Another one secured."],
    finish: { title: "You completed HUSS MODE.", text: "The town is glowing, and that's on you." },
    over: { title: "That's a wrap.", text: "The music stopped. The habits don't have to." },
    stories: [
      { id: "student", label: "Student", others: "outside", me: "I'm preparing for my exams." },
      { id: "fitness", label: "Fitness", others: "sleeping", me: "I'm building these gains." },
      { id: "reading", label: "Reading", others: "scrolling", me: "I'm finishing my book." },
      { id: "entrepreneur", label: "Entrepreneur", others: "chilling", me: "I'm building something." },
    ],
  },
};

/** The items of an avatar in words. How they look is in art/avatar.ts. */
export const ITEM_NAMES: Record<AvatarItem, string> = {
  BODY_MALE: "Male look", BODY_FEMALE: "Female look",
  SKIN_1: "Tone 1", SKIN_2: "Tone 2", SKIN_3: "Tone 3", SKIN_4: "Tone 4", SKIN_5: "Tone 5", SKIN_6: "Tone 6",
  HAIR_SHORT: "Short", HAIR_AFRO: "Afro", HAIR_BUN: "Bun", HAIR_LONG: "Long", HAIR_LOCS: "Locs", HAIR_SCARF: "Headscarf", HAIR_PONYTAIL: "Ponytail", HAIR_BRAIDS: "Braids", HAIR_PUFFS: "Puffs",
  COLOR_BLACK: "Black", COLOR_BROWN: "Brown", COLOR_COPPER: "Copper", COLOR_BLOND: "Blond", COLOR_PINK: "Pink", COLOR_BLUE: "Blue",
  TEE_GREEN: "Green tee", TEE_CORAL: "Coral tee", TEE_SKY: "Sky tee", HOODIE: "Hoodie", VARSITY: "Varsity jacket", NIGHT_SUIT: "Night suit", LEGEND_ARMOUR: "Legend armour",
  SNEAKERS: "Sneakers", HIGH_TOPS: "High-tops", RUNNERS: "Runners", GOLD_BOOTS: "Gold boots",
  CAP: "Cap", HEADBAND: "Comeback headband", FLAME_CROWN: "Flame crown",
  ROUND_GLASSES: "Round glasses", SHADES: "Shades",
  BACKPACK: "Backpack", HEADPHONES: "Headphones", MEDAL: "Medal", CAPE: "Cape",
  FLEX: "Flex", CELEBRATE: "Celebrate",
  PARK: "Park", ROOFTOP: "Rooftop", MAIN_STAGE: "Main stage",
  GLOW: "Glow", FLAMES: "Flames", STARDUST: "Stardust",
};

/** In the order they are offered, with what it's called to have nothing there. */
export const SLOTS: { slot: AvatarSlot; name: string; none?: string }[] = [
  { slot: "BODY", name: "Look" },
  { slot: "OUTFIT", name: "Outfit" },
  { slot: "HAIR", name: "Hair" },
  { slot: "HAIR_COLOR", name: "Hair colour" },
  { slot: "SKIN", name: "Skin" },
  { slot: "SHOES", name: "Shoes", none: "Plain shoes" },
  { slot: "HAT", name: "Headwear", none: "Nothing" },
  { slot: "GLASSES", name: "Glasses", none: "Nothing" },
  { slot: "EXTRA", name: "Extra", none: "Nothing" },
  { slot: "POSE", name: "Pose", none: "Relaxed" },
  { slot: "BACKDROP", name: "Place", none: "Street" },
  { slot: "AURA", name: "Aura", none: "Nothing" },
];

export const themeOf = (theme: string | null | undefined): EventTheme | null =>
  theme && Object.hasOwn(THEMES, theme) ? THEMES[theme] : null;
