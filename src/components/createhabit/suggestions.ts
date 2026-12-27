import type { HabitCategory, PreferredTime } from "../../types";

// Starting points for the plan form. Everything here can be typed over.

export const ACTION_SUGGESTIONS = ["Read", "Exercise", "Study", "Practise coding", "Journal", "Stretch"];
export const MINUTE_OPTIONS = [5, 10, 20, 30, 45, 60];
export const PLACE_SUGGESTIONS = ["at home", "at my desk", "at the gym", "in the library"];

const CUES: Record<PreferredTime, string[]> = {
  MORNING: ["wake up", "finish breakfast", "get dressed"],
  AFTERNOON: ["finish lunch", "finish my last class", "finish work"],
  EVENING: ["get home", "finish dinner", "brush my teeth"],
};

export const cueSuggestions = (time: PreferredTime | null): string[] =>
  time ? CUES[time] : ["finish breakfast", "get home", "finish dinner"];

/** Small versions of the plan: "read for 5 minutes" rather than "do less". */
export const minimumSuggestions = (title: string, minutes: number): string[] => {
  const action = title.trim() ? title.trim().charAt(0).toLowerCase() + title.trim().slice(1) : "do it";
  if (minutes >= 10) {
    const less = Math.max(5, Math.round(minutes / 4 / 5) * 5);
    return [`${action} for ${less} minutes`, `${action} for 2 minutes`];
  }
  return [`${action} for 2 minutes`, "just get everything ready"];
};

const CATEGORY_HINTS: [RegExp, HabitCategory][] = [
  [/gym|exercis|workout|run|walk|stretch|yoga|swim|cycl|train|sport/i, "HEALTH_FITNESS"],
  [/meditat|breath|journal|gratitude|mindful|sleep/i, "MENTAL_WELLNESS"],
  [/read|book|study|learn|revis|cod(e|ing)|language|course|notes/i, "LEARNING_EDUCATION"],
  [/draw|paint|write|music|guitar|piano|sing|photo/i, "CREATIVITY"],
  [/budget|save|saving|spend|money|invest/i, "FINANCE"],
  [/pray|bible|quran|scripture|church/i, "SPIRITUALITY"],
  [/cook|water|vegetable|fruit|meal|eat/i, "NUTRITION"],
  [/plan|tidy|clean|inbox|email|organi[sz]e/i, "PRODUCTIVITY"],
];

/** Used to match squads. The user can change it before joining one. */
export const guessCategory = (title: string): HabitCategory =>
  CATEGORY_HINTS.find(([pattern]) => pattern.test(title))?.[1] ?? "GENERAL";

export const CATEGORY_OPTIONS: { value: HabitCategory; label: string }[] = [
  { value: "HEALTH_FITNESS", label: "Health and fitness" },
  { value: "MENTAL_WELLNESS", label: "Mental wellness" },
  { value: "LEARNING_EDUCATION", label: "Learning" },
  { value: "CREATIVITY", label: "Creativity" },
  { value: "PRODUCTIVITY", label: "Productivity" },
  { value: "FINANCE", label: "Money" },
  { value: "RELATIONSHIPS", label: "Relationships" },
  { value: "SPIRITUALITY", label: "Spirituality" },
  { value: "NUTRITION", label: "Food and drink" },
  { value: "LIFESTYLE", label: "Lifestyle" },
  { value: "ADDICTION_AND_RECOVERY", label: "Recovery" },
  { value: "GENERAL", label: "Something else" },
];
