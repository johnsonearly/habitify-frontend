import { EMPTY_PLAN } from "./plan.ts";
import type { AvatarItem, HabitFocus, HabitPlan, Lane } from "../types";

/** Everything someone has filled in while creating a habit. */
export interface HabitDraft {
  plan: HabitPlan;
  withStages: boolean;
  focus: HabitFocus | null;
  /** 0 what to get better at, 1 the habit, 2 when. */
  step: number;
  /** Only while they plan it on the way into an event. */
  game?: GameDraft;
}

export type BuildScene = "intro" | "mine" | "lane" | "mission" | "action" | "days" | "you" | "go";

/** Where someone is in the scenes before an event (components/event/build), and what they chose there. */
export interface GameDraft {
  scene: BuildScene;
  lane: Lane | null;
  /** Habits they already have and play with. Empty while they plan a new one. */
  habitIds: string[];
  /** Missing in drafts from before there was a choice. */
  body?: AvatarItem;
  skin: AvatarItem;
  hair: AvatarItem;
  showName: boolean;
  /** The habits there were before the first try to save this one. If an answer got lost, they tell whether it's there. */
  before: string[] | null;
  /** The habit this draft became, and the plan as it was saved, for when joining didn't work the first time. */
  made: { habitId: string; plan: string } | null;
}

interface StoredDraft extends HabitDraft {
  /** Who wrote it, or null for a visitor without an account. */
  owner: string | null;
  /** They chose to save it and are on their way to sign in. */
  waiting: boolean;
}

const KEY = "habit_draft";
const SCENES: BuildScene[] = ["intro", "mine", "lane", "mission", "action", "days", "you", "go"];

// Session storage: it survives the trip to Google and back, stays in this tab, and goes when the tab closes.

export const clearDraft = () => sessionStorage.removeItem(KEY);

export const saveDraft = ({ plan, withStages, focus, step, game }: HabitDraft, owner: string | null, waiting = false) => {
  const stored: StoredDraft = { plan, withStages, focus, step, owner, waiting, ...(game && { game }) };
  sessionStorage.setItem(KEY, JSON.stringify(stored));
};

const isGame = (game: GameDraft | undefined): game is GameDraft => SCENES.includes(game?.scene as BuildScene) && Array.isArray(game?.habitIds);

/** Drafts from before the question about what to get better at started with the habit itself. */
const stepOf = ({ step, focus }: StoredDraft): number => {
  if (![0, 1, 2].includes(step)) return 0;
  return focus === undefined ? Math.min(step + 1, 2) : step;
};

/**
 * The draft kept in this tab. `username` is who is signed in now, or null. A draft that someone else wrote
 * under their own account is thrown away instead of handed over.
 */
export const readDraft = (username: string | null): StoredDraft | null => {
  try {
    const stored = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as StoredDraft | null;
    if (typeof stored?.plan?.title !== "string" || !Array.isArray(stored.plan.scheduledDays)) return null;
    if (stored.owner && username && stored.owner !== username) {
      clearDraft();
      return null;
    }
    return {
      plan: { ...EMPTY_PLAN, ...stored.plan },
      withStages: stored.withStages === true,
      focus: stored.focus ?? null,
      step: stepOf(stored),
      owner: stored.owner ?? null,
      waiting: stored.waiting === true,
      ...(isGame(stored.game) && { game: stored.game }),
    };
  } catch {
    return null;
  }
};
