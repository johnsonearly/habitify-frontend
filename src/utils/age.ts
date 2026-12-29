import { todayIso } from "./date.ts";

/** Same rule as the backend (MinimumAge.java), which checks it again. */
export const MINIMUM_AGE = 18;

/**
 * The latest date of birth that is old enough, as "YYYY-MM-DD". Only for comparing: on 29 February it can name
 * a day that didn't exist, and someone born on 29 February turns 18 on 1 March.
 */
export const latestBirthDate = (today = todayIso()): string =>
  `${Number(today.slice(0, 4)) - MINIMUM_AGE}${today.slice(4)}`;

/** What is wrong with a date of birth, or null when it's fine. */
export const birthDateProblem = (dateOfBirth: string, today = todayIso()): string | null => {
  if (!dateOfBirth) return "Enter your date of birth.";
  if (dateOfBirth > today) return "Your date of birth can't be in the future.";
  if (dateOfBirth > latestBirthDate(today)) return `You need to be at least ${MINIMUM_AGE} to join SquadUp.`;
  return null;
};
