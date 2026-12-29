// Check-ins made without a connection. They wait here until the backend has them: until then they are not saved.
// The rules that make this safe:
//  - they are kept per account and only ever sent as that account
//  - the backend records a day once, so sending one twice changes nothing
//  - each carries its own day, and the backend refuses a day that is over

export interface PendingCheckIn {
  habitId: string;
  minimum: boolean;
  /** The day it was tapped, "YYYY-MM-DD". */
  date: string;
  /** "failed" means it can't be saved any more. */
  state: "waiting" | "failed";
}

const key = (username: string) => `squadup:pending:${username}`;

const isPending = (item: unknown): item is PendingCheckIn => {
  const { habitId, date, state } = (item ?? {}) as Partial<PendingCheckIn>;
  return typeof habitId === "string" && typeof date === "string" && (state === "waiting" || state === "failed");
};

export const readPending = (username: string | null): PendingCheckIn[] => {
  if (!username) return [];
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key(username)) ?? "[]");
    return Array.isArray(stored) ? stored.filter(isPending) : [];
  } catch {
    return [];
  }
};

const write = (username: string, items: PendingCheckIn[]) => {
  if (items.length === 0) localStorage.removeItem(key(username));
  else localStorage.setItem(key(username), JSON.stringify(items));
};

/** One per habit: tapping again replaces what was waiting. */
export const addPending = (username: string, item: PendingCheckIn): void =>
  write(username, [...readPending(username).filter((other) => other.habitId !== item.habitId), item]);

export const removePending = (username: string, habitId: string): void =>
  write(username, readPending(username).filter((item) => item.habitId !== habitId));

export const failPending = (username: string, habitId: string): void =>
  write(
    username,
    readPending(username).map((item) => (item.habitId === habitId ? { ...item, state: "failed" } : item)),
  );

export const clearFailed = (username: string): void =>
  write(username, readPending(username).filter((item) => item.state !== "failed"));

export const clearPending = (username: string): void => write(username, []);

/** What sending one led to, from the kind of answer. */
export const outcomeOf = (errorKind: string | null): "saved" | "wait" | "failed" => {
  // A conflict means that day is already recorded, for example because only the first answer got lost.
  if (errorKind === null || errorKind === "conflict") return "saved";
  if (errorKind === "network" || errorKind === "server" || errorKind === "unauthenticated") return "wait";
  return "failed";
};
