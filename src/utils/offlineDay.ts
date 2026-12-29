import type { HabitDTO } from "../types";

// Today's habits, so the dashboard has something to show when it's opened without a connection. This is private, so
// it is kept per account, leaves out personal notes, and goes away on sign-out or when someone else signs in.

const PREFIX = "squadup:day:";

interface StoredDay {
  date: string;
  habits: HabitDTO[];
}

export const saveDay = (username: string | null, date: string, habits: HabitDTO[]): void => {
  if (!username) return;
  const day: StoredDay = { date, habits: habits.map((habit) => ({ ...habit, description: null, milestones: [] })) };
  try {
    localStorage.setItem(PREFIX + username, JSON.stringify(day));
  } catch {
    // Storage is full or switched off. Opening offline then just shows the usual message.
  }
};

/** Only the same day: what is planned and done changes overnight. */
export const readDay = (username: string | null, date: string): HabitDTO[] | null => {
  if (!username) return null;
  try {
    const day = JSON.parse(localStorage.getItem(PREFIX + username) ?? "null") as StoredDay | null;
    return day?.date === date && Array.isArray(day.habits) ? day.habits : null;
  } catch {
    return null;
  }
};

export const forgetDays = (): void => {
  for (const key of Object.keys(localStorage)) if (key.startsWith(PREFIX)) localStorage.removeItem(key);
};
