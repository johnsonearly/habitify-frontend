import type { EmailKind, EmailState } from "../../types";

/** "Accepted" is never called "delivered": the provider taking an email doesn't mean it arrived. */
export const STATES: Record<EmailState, { label: string; text: string; className: string }> = {
  QUEUED: { label: "Waiting", text: "Goes out soon, or is tried again", className: "bg-amber-100 text-amber-900" },
  SENDING: { label: "On its way out", text: "Being handed to the provider", className: "bg-sky-100 text-sky-900" },
  ACCEPTED: { label: "Accepted", text: "The provider has it. We don't know yet whether it arrived", className: "bg-sky-100 text-sky-900" },
  DELIVERED: { label: "Delivered", text: "Their mail server took it", className: "bg-green-100 text-green-800" },
  BOUNCED: { label: "Bounced", text: "Their mail server refused it", className: "bg-red-100 text-red-800" },
  COMPLAINED: { label: "Reported", text: "Marked as spam. Nothing optional goes there any more", className: "bg-red-100 text-red-800" },
  FAILED: { label: "Failed", text: "It couldn't be sent, or the provider never answered", className: "bg-red-100 text-red-800" },
  CANCELLED: { label: "Withdrawn", text: "No longer wanted by the time it was due", className: "bg-gray-100 text-gray-700" },
  BLOCKED: { label: "Held back", text: "Something it needs isn't set up", className: "bg-amber-100 text-amber-900" },
};

export const KINDS: Record<EmailKind, { title: string; text: string }> = {
  WELCOME: { title: "Welcome", text: "Once, right after someone signs up. It also asks them to confirm their address." },
  EMAIL_CONFIRMATION: { title: "Confirm your address", text: "When someone asks for the link again." },
  PASSWORD_RESET: { title: "New password", text: "When someone forgot theirs." },
  SECURITY_NOTICE: { title: "Security notice", text: "After a new password, or when Google is connected." },
  HABIT_REMINDER: { title: "Habit reminder", text: "At the time someone picked, when something planned isn't done. Only for people who switched it on." },
  WEEKLY_PROGRESS: { title: "Weekly progress", text: "On Monday mornings. Only for people who switched it on." },
  WEEKLY_SUMMARY: { title: "Week in the event", text: "The morning after each week of an event. Only for people who switched it on." },
  EVENT_JOINED: { title: "Joined", text: "Right after someone joins an event." },
  EVENT_STARTING_SOON: { title: "Starts tomorrow", text: "The day before the start, for people who joined early." },
  EVENT_STARTED: { title: "The game is on", text: "The morning of the first day, for people who joined early." },
  EVENT_RESULTS: { title: "Results", text: "Two days after the end, when the ranking is final everywhere." },
  AVATAR_REWARD: { title: "Character evolved", text: "The morning after someone reaches a new stage. Only for people who agreed." },
  EVENT_MILESTONE: { title: "Halfway, and finished", text: "The morning after the halfway chest or the finish. Only for people who agreed." },
  EVENT_FINISH_NEAR: { title: "Almost there", text: "When two days of showing up are left. Only for people who agreed." },
  ACHIEVEMENT: { title: "Achievement", text: "The morning after someone earns one. Only for people who agreed." },
  SQUAD_GOAL: { title: "Squad goal", text: "The morning after a squad reaches its weekly goal. Only for members who agreed." },
  TEST: { title: "Test", text: "Sent from this page." },
  NEWSLETTER: { title: "Newsletter", text: "From before newsletters were taken out." },
};

const ACTIONS: Record<string, string> = {
  EMAIL_RETRIED: "Tried an email again",
  EMAIL_TESTED: "Sent a test",
  AUTOMATIC_EMAIL_ON: "Switched on an automatic email",
  AUTOMATIC_EMAIL_OFF: "Switched off an automatic email",
};
export const describeAdminAction = (action: string): string => ACTIONS[action] ?? action.toLowerCase().replaceAll("_", " ");

export const kindTitle = (kind: string): string => KINDS[kind as EmailKind]?.title ?? kind;

export const formatWhen = (instant: string): string =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(instant));
