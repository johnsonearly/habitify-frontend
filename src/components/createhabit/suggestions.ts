import type { HabitCategory, HabitFocus, PreferredTime } from "../../types";

// Starting points for the plan form. Everything here can be typed over.

export const ACTION_SUGGESTIONS = ["Work out", "Read 10 pages", "Study for 30 minutes", "Practise coding", "Go for a walk"];

/** What someone wants to get better at. It only decides which ideas they see and, if the habit itself doesn't tell, its category. */
export const FOCUSES: { id: HabitFocus; label: string; category: HabitCategory; ideas: string[] }[] = [
  { id: "fitness", label: "Fitness", category: "HEALTH_FITNESS", ideas: ["Work out", "Go for a walk", "Stretch for 10 minutes"] },
  { id: "studying", label: "Studying", category: "LEARNING_EDUCATION", ideas: ["Study for 30 minutes", "Review my notes", "Do one past question"] },
  { id: "reading", label: "Reading", category: "LEARNING_EDUCATION", ideas: ["Read 10 pages", "Read for 20 minutes", "Read one chapter"] },
  { id: "skill", label: "Learning a skill", category: "LEARNING_EDUCATION", ideas: ["Practise coding", "Practise a language", "Practise the guitar"] },
  { id: "wellness", label: "Wellness", category: "MENTAL_WELLNESS", ideas: ["Meditate for 5 minutes", "Write in my journal", "Go to bed on time"] },
  { id: "productivity", label: "Productivity", category: "PRODUCTIVITY", ideas: ["Plan my day", "Tidy my desk", "Clear my inbox"] },
  { id: "other", label: "Something else", category: "GENERAL", ideas: ACTION_SUGGESTIONS },
];

export const ideasFor = (focus: HabitFocus | null): string[] => FOCUSES.find(({ id }) => id === focus)?.ideas ?? ACTION_SUGGESTIONS;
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
export const guessCategory = (title: string, focus: HabitFocus | null = null): HabitCategory =>
  CATEGORY_HINTS.find(([pattern]) => pattern.test(title))?.[1] ?? FOCUSES.find(({ id }) => id === focus)?.category ?? "GENERAL";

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
