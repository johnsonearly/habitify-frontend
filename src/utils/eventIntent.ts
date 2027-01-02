const KEY = "joining_event";

// Someone said they want to join, but first needs a habit or an account. Kept in this tab only.

export const rememberEvent = (eventId: string) => sessionStorage.setItem(KEY, eventId);

export const intendedEvent = (): string | null => sessionStorage.getItem(KEY);

export const forgetEvent = () => sessionStorage.removeItem(KEY);
