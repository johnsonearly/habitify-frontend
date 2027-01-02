import { intendedEvent } from "./eventIntent";
import { readDraft } from "./habitDraft";
import { currentUsername } from "./session";
import { readStarterHabit } from "./starterHabit";

/** Where to go after signing in: back to a plan that was waiting to be saved, an event they wanted to join, or the dashboard. */
export const afterSignIn = (): { to: string; planWaiting: boolean } => {
  const planWaiting = readDraft(currentUsername())?.waiting === true;
  const eventId = intendedEvent();
  return { to: planWaiting ? "/create-habit" : eventId ? `/events/${eventId}` : "/dashboard", planWaiting };
};

/** Where a new account starts. Someone who is already planning carries on with that and skips the welcome. */
export const afterSignUp = (): { to: string; planWaiting: boolean } => {
  const planWaiting = readDraft(currentUsername()) !== null;
  return { to: planWaiting || readStarterHabit() || intendedEvent() ? "/create-habit" : "/welcome", planWaiting };
};
