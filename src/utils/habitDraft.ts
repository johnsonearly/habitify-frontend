import { EMPTY_PLAN } from "./plan.ts";
import type { HabitPlan } from "../types";

/** Everything someone has filled in while creating a habit. */
export interface HabitDraft {
  plan: HabitPlan;
  withStages: boolean;
  step: number;
}

interface StoredDraft extends HabitDraft {
  /** Who wrote it, or null for a visitor without an account. */
  owner: string | null;
  /** They chose to save it and are on their way to sign in. */
  waiting: boolean;
}

const KEY = "habit_draft";

// Session storage: it survives the trip to Google and back, stays in this tab, and goes when the tab closes.

export const clearDraft = () => sessionStorage.removeItem(KEY);

export const saveDraft = ({ plan, withStages, step }: HabitDraft, owner: string | null, waiting = false) => {
  const stored: StoredDraft = { plan, withStages, step, owner, waiting };
  sessionStorage.setItem(KEY, JSON.stringify(stored));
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
      step: [0, 1, 2].includes(stored.step) ? stored.step : 0,
      owner: stored.owner ?? null,
      waiting: stored.waiting === true,
    };
  } catch {
    return null;
  }
};
