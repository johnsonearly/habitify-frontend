// Mirrors dto.email in the backend.

export type ReminderFrequency = "EVERY_DAY" | "WEEKDAYS" | "TWICE_A_WEEK";

/** What people decide about themselves. Messages about the account aren't among them. */
export interface EmailChoices {
  eventUpdates: boolean;
  weeklySummary: boolean;
  reminders: boolean;
  achievements: boolean;
  squad: boolean;
}

/** GET and PUT /api/v1/email/preferences. When saving, what is left out stays as it is. */
export interface EmailPreferences extends EmailChoices {
  email: string | null;
  /** False while the server isn't set up to send emails. */
  available: boolean;
  /** Nothing is sent to this address any more: it bounced or was reported. */
  blocked: boolean;
  /** They showed that the address is theirs. */
  confirmed: boolean;
  /** Whether achievements and squad emails can be switched on yet. */
  canAgree: boolean;
  /** "HH:mm" in `timezone`. */
  reminderTime: string;
  timezone: string | null;
  reminderFrequency: ReminderFrequency;
  /** Empty for all of them. */
  reminderHabits: string[];
}

export type EmailGroup = "ACCOUNT" | "REMINDERS" | "EVENT" | "SUMMARY" | "ACHIEVEMENTS" | "SQUAD";

/** The same choices behind a link in an email, without an account. `email` is mostly hidden. */
export interface EmailLinkPreferences extends EmailChoices {
  email: string;
  /** What the email they came from belongs to. */
  about: EmailGroup | null;
  blocked: boolean;
  canAgree: boolean;
}

/** Who would be writing. The law wants this next to the question whether someone wants emails. */
export interface EmailSender {
  name: string;
  postalAddress: string | null;
  contact: string | null;
  canAgree: boolean;
}

/* ---------- For admins ---------- */

export type EmailKind =
  | "WELCOME"
  | "EMAIL_CONFIRMATION"
  | "PASSWORD_RESET"
  | "SECURITY_NOTICE"
  | "HABIT_REMINDER"
  | "WEEKLY_SUMMARY"
  | "WEEKLY_PROGRESS"
  | "EVENT_JOINED"
  | "EVENT_STARTING_SOON"
  | "EVENT_STARTED"
  | "EVENT_RESULTS"
  | "AVATAR_REWARD"
  | "EVENT_MILESTONE"
  | "EVENT_FINISH_NEAR"
  | "ACHIEVEMENT"
  | "SQUAD_GOAL"
  | "TEST"
  | "NEWSLETTER";

export type EmailState = "QUEUED" | "SENDING" | "ACCEPTED" | "DELIVERED" | "BOUNCED" | "COMPLAINED" | "FAILED" | "CANCELLED" | "BLOCKED";

export interface EmailOverview {
  sender: {
    provider: string;
    ready: boolean;
    /** Names of settings, never their values. */
    missing: string[];
    from: string | null;
    replyTo: string | null;
    supportAddress: string | null;
    hasMailingAddress: boolean;
    hasWebhook: boolean;
    /** Why nothing goes out at the moment. */
    problem: string | null;
  };
  webhook: { lastReport: string | null; refused: number; lastRefused: string | null };
  /** States without any emails are left out. */
  counts: Partial<Record<EmailState, number>>;
}

export interface EmailRecord {
  id: string;
  kind: EmailKind;
  state: EmailState;
  /** Mostly hidden. */
  to: string;
  attempts: number;
  problem: string | null;
  createdAt: string;
  nextAttemptAt: string | null;
  acceptedAt: string | null;
  delayedAt: string | null;
  deliveredAt: string | null;
  canRetry: boolean;
}

export interface EmailRecords {
  items: EmailRecord[];
  page: number;
  pages: number;
  total: number;
}

export interface WebhookProblem {
  id: string;
  type: string;
  messageId: string | null;
  problem: string | null;
  at: string;
}

export interface AutomaticEmail {
  kind: EmailKind;
  enabled: boolean;
}

export interface AdminAction {
  at: string;
  admin: string;
  action: string;
  subjectId: string | null;
  detail: string | null;
}
