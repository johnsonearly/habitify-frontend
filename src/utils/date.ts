export const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";

  if (hour < 18) return "Good afternoon";

  return "Good evening";
};

export const formatDashboardDate = () => {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
};

/** "YYYY-MM-DD" as a local date. `new Date(iso)` would read it as UTC and can land on the day before. */
export const parseDay = (iso: string): Date => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Today in the user's own time zone, in the backend's date format. */
export const todayIso = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/** "2026-06-08", -7 -> "2026-06-01" */
export const addDays = (iso: string, days: number): string => {
  const date = parseDay(iso);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** Whole days from today: -1 is yesterday, 1 is tomorrow. */
const daysFromToday = (iso: string): number =>
  Math.round((parseDay(iso).getTime() - parseDay(todayIso()).getTime()) / 86_400_000);

/** "today", "tomorrow", "yesterday", "Thursday" (within a week) or "12 March". Reads naturally mid-sentence. */
export const formatDay = (iso: string): string => {
  const diff = daysFromToday(iso);
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff === -1) return "yesterday";
  const options: Intl.DateTimeFormatOptions =
    Math.abs(diff) < 7 ? { weekday: "long" } : { day: "numeric", month: "long" };
  return new Intl.DateTimeFormat("en-GB", options).format(parseDay(iso));
};

/** "19:00" -> "7 PM", "07:30" -> "7:30 AM". The same wording reminders use. */
export const formatClock = (time: string): string => {
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 || 12}${minute ? `:${pad(minute)}` : ""} ${hour < 12 ? "AM" : "PM"}`;
};

/** When something happened: "7:30 PM" today, otherwise "yesterday", "Thursday" or "12 March". */
export const formatMoment = (instant: string): string => {
  const when = new Date(instant);
  const day = `${when.getFullYear()}-${pad(when.getMonth() + 1)}-${pad(when.getDate())}`;
  return daysFromToday(day) === 0 ? formatClock(`${when.getHours()}:${when.getMinutes()}`) : formatDay(day);
};

export const formatShortDate = (iso: string): string =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(parseDay(iso));

export const formatMonth = (iso: string): string =>
  new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(parseDay(iso));
