import { currentUsername } from "./session.ts";

// Small things someone waved away on this device, such as the install suggestion. Kept apart per account, and
// under a scrambled name so a shared computer doesn't list who used it.

type Note = "install" | "first-habit" | "first-check-in" | "easier" | `event:${string}`;

const scramble = (text: string) => {
  let hash = 5381;
  for (const char of text) hash = (hash * 33 + char.codePointAt(0)!) % 4_294_967_291;
  return hash.toString(36);
};

const key = () => `squadup:notes:${scramble(currentUsername() ?? "")}`;

const read = (): string[] => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key()) ?? "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
};

export const wasDismissed = (note: Note): boolean => read().includes(note);

export const dismiss = (note: Note): void => {
  if (!wasDismissed(note)) localStorage.setItem(key(), JSON.stringify([...read(), note]));
};
