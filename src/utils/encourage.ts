import type { HabitDTO } from "../types";

interface EventVoice {
  /** Sessions of the event so far, this one included. */
  done: number;
  /** The first is for the first session. */
  reactions: string[];
}

/** What to say after a check-in. `turn` goes up by one each time, so the same line never comes twice in a row. */
export const doneMessage = (
  before: Pick<HabitDTO, "missedDate">,
  after: Pick<HabitDTO, "streak">,
  turn: number,
  event: EventVoice | null = null,
): string => {
  if (event) {
    const [first, ...others] = event.reactions;
    return event.done <= 1 ? first : others[turn % others.length];
  }
  if (before.missedDate) return "Good to see you back at it.";
  const messages = ["Nice work!", "One more step forward.", "You're showing up for yourself."];
  if (after.streak > 1) messages.push("That's another one done.");
  if (after.streak > 2) messages.push("Consistency looks good on you.");
  return messages[turn % messages.length];
};

/** Sets the tone for the day. The numbers are next to the list itself. */
export const todayMessage = (habits: HabitDTO[]): string => {
  const today = habits.filter((habit) => habit.plannedToday);
  if (habits.length === 0) return "Let's start with one small habit.";
  if (habits.every((habit) => habit.paused)) return "You're taking a break. Come back whenever you like.";
  if (today.length === 0) return "Nothing planned today. Enjoy the break.";
  if (today.every((habit) => habit.completedToday)) return "Everything you planned for today is done. Well played.";
  if (today.every((habit) => habit.todayStatus)) return "That's everything for today.";
  if (today.some((habit) => habit.completedToday || habit.todayStatus === "MINIMUM")) return "You're making progress. Keep going.";
  if (habits.some((habit) => habit.missedDate)) return "One missed day doesn't erase your progress. Start again when you're ready.";
  return "Your next small step is waiting.";
};
