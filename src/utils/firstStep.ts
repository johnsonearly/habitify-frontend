import type { HabitDTO, UserProfileDTO } from "../types";
import { todayIso } from "./date.ts";
import { wasDismissed } from "./deviceNotes.ts";

export type FirstStep = { kind: "first-habit" | "first-check-in"; habit: HabitDTO };

/**
 * Whether someone just made their first habit, or just did it for the first time. Read from their data, so it
 * survives a reload, and undoing the check-in takes the message back too. `questXp` came on top of it in an event.
 */
export const firstStep = (user: UserProfileDTO | null, habits: HabitDTO[], questXp = 0): FirstStep | null => {
  if (!user) return null;
  const doneToday = habits.filter((habit) => habit.completedToday || habit.todayStatus === "MINIMUM");
  if (doneToday.length === 1 && user.xp > 0 && user.xp - questXp <= user.xpPerSession) {
    return wasDismissed("first-check-in") ? null : { kind: "first-check-in", habit: doneToday[0] };
  }
  const [habit] = habits;
  if (habits.length === 1 && user.xp === 0 && habit.startDate === todayIso() && !habit.todayStatus && !habit.paused) {
    return wasDismissed("first-habit") ? null : { kind: "first-habit", habit };
  }
  return null;
};
