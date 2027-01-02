import type { HabitDTO } from "../types";

/** Enough to know that someone means it, and early enough to help. */
const SESSIONS = 3;

/** A habit that is going, but whose plan has none of the parts that help on difficult days. */
export const couldBeEasier = (habits: HabitDTO[]): HabitDTO | null =>
  habits.find(
    ({ paused, last30Days, cue, minimumAction, backupPlan }) =>
      !paused && last30Days.completed + last30Days.minimum >= SESSIONS && !cue && !minimumAction && !backupPlan,
  ) ?? null;
