import type { HabitDTO } from "../../types";

export interface TourStep {
  title: string;
  text: string;
  /** Where to point: the first of these that is on screen. A step with none of them is left out. */
  targets: string[];
}

const at = (name: string) => `[data-tour="${name}"]`;

const ADD: TourStep = {
  title: "Add a habit",
  text: "Ready to build another one? Add it whenever you like. One or two at a time is plenty.",
  targets: [at("add-habit")],
};

const SQUAD: TourStep = {
  title: "Your squad, if you want one",
  text: "Find encouragement here from people working on goals of their own. It's optional, and your habits stay private unless you share them.",
  targets: [at("squad"), at("nav-squad")],
};

/** Follows what this person's dashboard actually has, rather than one fixed list. */
export const tourSteps = (habits: HabitDTO[]): TourStep[] => {
  if (habits.length === 0) {
    return [
      {
        title: "Start with one habit",
        text: "This is your dashboard, and your first habit is what brings it to life. Plan it here. It takes a minute or two.",
        targets: [at("first-habit")],
      },
      {
        title: "Everything you're building",
        text: "All your habits are listed here. You can change, pause or stop them at any time.",
        targets: [at("nav-habits")],
      },
      SQUAD,
    ];
  }

  const one = habits.length === 1;
  const planned = habits.some((habit) => habit.plannedToday);
  return [
    {
      title: "Today",
      text: planned
        ? `${one ? "Your habit shows" : "The habits you planned for today show"} up here on the days you chose.`
        : "Nothing is planned for today, so this is a free day. Your habits show up here on the days you chose.",
      targets: [at("today")],
    },
    {
      title: "Check in",
      text: "Done it? Tap the circle, and your progress updates right away. If that was a mistake, Undo appears next to it.",
      targets: [`${at("check-in")}:not(:disabled)`, at("check-in")],
    },
    {
      title: "Your progress",
      text: "What you did, out of what you planned. It shows how you're following through, not only how many days in a row.",
      targets: [at("progress")],
    },
    {
      title: "Your plan",
      text: "A plan ties a habit to something you already do, so it's easier to remember. Tap a habit's name to see or change it.",
      targets: [at("plan")],
    },
    ADD,
    SQUAD,
  ];
};
