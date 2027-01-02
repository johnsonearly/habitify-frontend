import type { LiveEvent } from "../types";

const KEY = "squadup:event-news";

// What the homepage last heard about events, so it can start with the right page instead of changing under someone's
// eyes. Only what every visitor sees: nobody's own progress.

export const rememberEvents = (events: LiveEvent[]): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify(events.map((event) => ({ ...event, participation: null }))));
  } catch {
    // Storage is full or switched off. The homepage then waits for the answer.
  }
};

/** Null when this browser never asked. */
export const rememberedEvents = (): LiveEvent[] | null => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!Array.isArray(stored)) return null;
    return stored.filter((event): event is LiveEvent => [event?.id, event?.theme, event?.opensOn, event?.startsOn, event?.endsOn].every((value) => typeof value === "string"));
  } catch {
    return null;
  }
};
