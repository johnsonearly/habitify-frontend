/** Whether this browser holds a session. Only for choosing what to show: the backend checks every request. */
export const isSignedIn = (): boolean => localStorage.getItem("access_token") !== null;
