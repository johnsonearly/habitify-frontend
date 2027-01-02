import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Flag, X } from "lucide-react";
import { Link } from "react-router-dom";

import AchievementBadge from "./AchievementBadge";
import { themeOf } from "../event/themes";
import { endCelebration, useCelebration } from "../../hooks/useCelebration";
import type { Reward } from "../../types";

const SHOWN_MS = 8000;
const PIECES = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * 2 * Math.PI;
  const reach = i % 2 ? 46 : 34;
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, color: ["bg-green-500", "bg-amber-400", "bg-green-300"][i % 3] };
});

const Circle = ({ children }: { children: ReactNode }) => (
  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
    {children}
  </span>
);

const newsOfEvent = ({ event }: Reward) => {
  const theme = themeOf(event?.theme);
  if (!event || !theme) return [];
  const icon = <AchievementBadge id={event.id} theme={event.theme} earned />;
  return [
    ...(event.completed ? [{ key: "finish", icon, ...theme.finish }] : []),
    ...(event.newStage !== null ? [{ key: "stage", icon, title: `Your avatar evolved: ${theme.stages[event.newStage - 1]?.name}`, text: `New looks are waiting in ${event.name}.` }] : []),
    ...(!event.completed && event.quests.some(({ quest }) => quest === "HALFWAY") ? [{ key: "halfway", icon, title: "Halfway there.", text: `${event.name}: your chest is open.` }] : []),
  ];
};

const newsIn = (reward: Reward) => [...newsOfEvent(reward), ...otherNews(reward)];

const otherNews = ({ newLevel, newLevelName, achievements, challengeCompleted }: Reward) => [
  ...(newLevel !== null
    ? [{ key: "level", icon: <Circle><ArrowUp className="h-5 w-5" /></Circle>, title: `Level ${newLevel}`, text: newLevelName ?? "" }]
    : []),
  ...achievements.map(({ id, title, condition }) => ({ key: id, icon: <AchievementBadge id={id} earned />, title, text: condition })),
  ...(challengeCompleted
    ? [{ key: "challenge", icon: <Circle><Flag className="h-5 w-5" /></Circle>, title: "Weekly challenge done", text: "You did what you set out to do this week." }]
    : []),
];

function Card({ reward }: { reward: Reward }) {
  const still = useReducedMotion();
  const [held, setHeld] = useState(false);
  const inEvent = newsOfEvent(reward).length > 0;

  // It leaves by itself, but never while someone is reading or using it. Everything in it is also on the profile.
  useEffect(() => {
    if (held) return;
    const timer = window.setTimeout(endCelebration, SHOWN_MS);
    return () => window.clearTimeout(timer);
  }, [held]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="pointer-events-auto w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-5 shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <ul className="min-w-0 space-y-4">
          {newsIn(reward).map(({ key, icon, title, text }, i) => (
            <li key={key} className="flex items-center gap-3.5">
              <span className="relative shrink-0">
                {i === 0 && !still &&
                  PIECES.map(({ x, y, color }, n) => (
                    <motion.span
                      key={n}
                      aria-hidden="true"
                      initial={{ x: 0, y: 0, opacity: 1 }}
                      animate={{ x, y, opacity: 0 }}
                      transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
                      className={`absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full ${color}`}
                    />
                  ))}
                <motion.span
                  className="relative block"
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.35, delay: 0.1 * i, ease: "easeOut" }}
                >
                  {icon}
                </motion.span>
              </span>
              <div className="min-w-0">
                <p className="font-bold text-gray-900">{title}</p>
                <p className="text-sm text-gray-600">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={endCelebration}
          aria-label="Close"
          className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-500 hover:bg-gray-50 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-green-600"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <Link
        to={inEvent ? `/events/${reward.event!.id}` : "/profile"}
        onClick={endCelebration}
        className="mt-3 inline-block rounded text-sm font-medium text-gray-700 underline underline-offset-4 hover:text-gray-900 pointer-coarse:py-2"
      >
        {inEvent ? `See it in ${reward.event!.name}` : "See it on your profile"}
      </Link>
    </motion.div>
  );
}

/** Levels, achievements and finished challenges. It sits beside the page and never blocks it. */
export default function Celebration() {
  const reward = useCelebration((state) => state.reward);
  useEffect(() => endCelebration, []);
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 flex justify-center md:inset-x-auto md:bottom-6 md:right-6 md:w-96"
    >
      <AnimatePresence>{reward && <Card key={JSON.stringify(reward)} reward={reward} />}</AnimatePresence>
    </div>
  );
}
