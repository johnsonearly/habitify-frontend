import { create } from "zustand";
import toast from "react-hot-toast";

import { toApiError } from "../api/errors";
import { queryClient } from "../api/queryClient";
import { checkInToHabit } from "../api/services/habits.service";
import { todayIso } from "../utils/date";
import {
  addPending,
  clearFailed,
  clearPending,
  failPending,
  outcomeOf,
  readPending,
  removePending,
  type PendingCheckIn,
} from "../utils/pendingCheckIns";
import { currentUsername } from "../utils/session";
import { combineRewards } from "../utils/rewards";
import type { Reward } from "../types";
import { celebrate } from "./useCelebration";
import { queryKeys } from "./queryKeys";
import { useReachable } from "./useConnected";

const RETRY_MS = 15_000;

interface PendingState {
  items: PendingCheckIn[];
  /** The one being sent right now: too late to take back. */
  sendingId: string | null;
}

/** Check-ins of the signed-in person that the backend doesn't have yet. */
export const usePendingCheckIns = create<PendingState>(() => ({ items: readPending(currentUsername()), sendingId: null }));

/** Shows what is stored for whoever is signed in now. */
export const reloadPending = (): void => usePendingCheckIns.setState({ items: readPending(currentUsername()) });

const change = (apply: (username: string) => void) => {
  const username = currentUsername();
  if (username) apply(username);
  reloadPending();
};

export const keepForLater = (habitId: string, minimum: boolean, date: string): void =>
  change((username) => addPending(username, { habitId, minimum, date, state: "waiting" }));

export const cancelPending = (habitId: string): void => change((username) => removePending(username, habitId));

export const dismissFailed = (): void => change(clearFailed);

export const dropPending = (): void => change(clearPending);

const waiting = (username: string) => readPending(username).filter((item) => item.state === "waiting");

const send = async () => {
  const username = currentUsername();
  if (!username) return;
  let saved = 0;
  const rewards: Reward[] = [];
  for (const { habitId, minimum, date } of waiting(username)) {
    if (currentUsername() !== username) break; // never send one person's check-in as someone else
    let kind: string | null = "invalid"; // that day is over
    if (date === todayIso()) {
      usePendingCheckIns.setState({ sendingId: habitId });
      kind = await checkInToHabit(habitId, minimum, date).then(
        ({ reward }) => {
          if (reward) rewards.push(reward);
          return null;
        },
        (error) => toApiError(error).kind,
      );
    }
    const outcome = outcomeOf(kind);
    if (outcome === "wait") break;
    if (outcome === "failed") failPending(username, habitId);
    else {
      removePending(username, habitId);
      saved++;
    }
  }
  usePendingCheckIns.setState({ sendingId: null });
  if (saved > 0) {
    await Promise.all(
      [queryKeys.habitData, queryKeys.user, queryKeys.achievements, queryKeys.squads, queryKeys.notifications].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
    toast.success(saved === 1 ? "Your check-in is saved now." : `Your ${saved} check-ins are saved now.`);
    if (currentUsername() === username) celebrate(combineRewards(rewards));
  }
  reloadPending();
};

let sending: Promise<void> | null = null; // one at a time

export const sendPending = (): Promise<void> => {
  sending ??= send().finally(() => (sending = null));
  return sending;
};

/** Tries on opening, on coming back online or back to the app, and now and then: "online" isn't always reported. */
export const watchPending = (): void => {
  const attempt = () => {
    const username = currentUsername();
    if (document.visibilityState === "visible" && navigator.onLine && username && waiting(username).length > 0) void sendPending();
  };
  window.addEventListener("online", attempt);
  document.addEventListener("visibilitychange", attempt);
  window.setInterval(attempt, RETRY_MS);
  // Something got through again, so what is on screen may be old.
  useReachable.subscribe(({ reachable }) => {
    if (!reachable) return;
    void queryClient.invalidateQueries();
    attempt();
  });
  // Another tab may have added or sent some.
  window.addEventListener("storage", reloadPending);
  attempt();
};
