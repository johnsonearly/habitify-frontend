import { clearDraft } from "./habitDraft";

const KEY = "starter_habit";

/** Remembers the habit picked on the homepage, so the form opens with it. A different pick starts a new plan. */
export const chooseStarterHabit = (title: string) => {
  if (title !== readStarterHabit()) clearDraft();
  sessionStorage.setItem(KEY, title);
};

export const readStarterHabit = (): string => sessionStorage.getItem(KEY) ?? "";

export const clearStarterHabit = () => sessionStorage.removeItem(KEY);
