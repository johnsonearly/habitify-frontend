const KEY = "starter_habit";

/** Remembers the habit picked on the homepage while someone signs up, so the form opens with it. */
export const chooseStarterHabit = (title: string) => sessionStorage.setItem(KEY, title);

export const readStarterHabit = (): string => sessionStorage.getItem(KEY) ?? "";

export const clearStarterHabit = () => sessionStorage.removeItem(KEY);
