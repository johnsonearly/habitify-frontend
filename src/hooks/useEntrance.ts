import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/** As long as the last part in index.css takes. */
const LENGTH_MS = 3200;
const keyOf = (eventId: string) => `squadup:entrance:${eventId}`;

/** The entrance on an event's about page plays the first time someone sees an event in this browser, and after that when they ask for it. */
export const useEntrance = (eventId: string) => {
  const still = useReducedMotion() === true;
  const [round, setRound] = useState(() => (localStorage.getItem(keyOf(eventId)) ? 0 : 1));
  const [finished, setFinished] = useState(0);
  const isPlaying = !still && round > finished;

  useEffect(() => {
    if (!isPlaying) return;
    localStorage.setItem(keyOf(eventId), "seen");
    const timer = window.setTimeout(() => setFinished(round), LENGTH_MS);
    return () => window.clearTimeout(timer);
  }, [isPlaying, round, eventId]);

  return { isPlaying, canPlay: !still, skip: () => setFinished(round), replay: () => setRound((n) => n + 1), round };
};
