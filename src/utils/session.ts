/** Whether this browser holds a session. Only for choosing what to show: the backend checks every request. */
export const isSignedIn = (): boolean => localStorage.getItem("access_token") !== null;

/** Who the access token was made for. Only for telling people on this browser apart, never as proof. */
export const currentUsername = (): string | null => {
  try {
    const payload = localStorage.getItem("access_token")!.split(".")[1];
    const { sub } = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as { sub?: unknown };
    return typeof sub === "string" ? sub : null;
  } catch {
    return null;
  }
};
