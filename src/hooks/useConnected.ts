import { useSyncExternalStore } from "react";
import { create } from "zustand";

const subscribe = (onChange: () => void) => {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
};

/** Whether the last request got any answer at all. Kept by src/api/axios.ts. */
export const useReachable = create<{ reachable: boolean }>(() => ({ reachable: true }));

export const setReachable = (reachable: boolean): void => {
  if (useReachable.getState().reachable !== reachable) useReachable.setState({ reachable });
};

/** The browser only knows about its own network, and says "online" on a train with no signal. So ask both. */
export const useConnected = (): boolean => {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  const { reachable } = useReachable();
  return online && reachable;
};
