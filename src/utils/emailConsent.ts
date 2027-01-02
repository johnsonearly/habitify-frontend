import type { EmailChoices, EmailGroup } from "../types";

// What people agree to. The backend keeps the same words as proof (EmailPreferences.java), so change both together.

/** Next to a box at sign-up that starts out empty. */
export const SIGN_UP_WORDING = "Email me when my character evolves, when I earn an achievement and when my squad reaches its goal. I can unsubscribe at any time.";

/** The optional emails, in the order of the settings. `commercial` ones need the sender's name and address next to them. */
export const EMAIL_CHOICES: { key: keyof EmailChoices; group: EmailGroup; title: string; wording: string; commercial: boolean }[] = [
  { key: "reminders", group: "REMINDERS", title: "Habit reminders", wording: "Habit reminders by email. One email at my time, when something I planned isn't done yet.", commercial: false },
  { key: "weeklySummary", group: "SUMMARY", title: "Weekly progress", wording: "My week by email: what I did and what's next.", commercial: false },
  { key: "eventUpdates", group: "EVENT", title: "HUSS MODE and other events", wording: "Emails about events I'm in: when I join, when it starts and how it ended.", commercial: false },
  { key: "achievements", group: "ACHIEVEMENTS", title: "Achievements and character", wording: "Emails when my character evolves or I earn an achievement.", commercial: true },
  { key: "squad", group: "SQUAD", title: "Squad goals", wording: "Emails when my squad reaches its weekly goal.", commercial: true },
];
