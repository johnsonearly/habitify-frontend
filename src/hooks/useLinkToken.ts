import { useEffect, useState } from "react";

/** What is behind the # of a link in an email. It is taken out of the address bar right away, so it isn't left in the history. */
export function useLinkToken(): string {
  const [token] = useState(() => window.location.hash.slice(1));
  useEffect(() => {
    if (window.location.hash) window.history.replaceState(window.history.state, "", window.location.pathname);
  }, []);
  return token;
}
