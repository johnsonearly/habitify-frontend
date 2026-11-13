import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";

import ProgressBar from "../dashboard/ui/ProgressBar";
import Streak from "../dashboard/ui/Streak";
import type { Habit } from "../../types";

interface Props {
  habit: Habit;
  onCheckIn: (id: string) => void;
}

const doneMessage = (streak: number) =>
  streak >= 3 ? `${streak} days running. See you tomorrow.` : "Done for today. Nice one.";

export default function HabitRow({ habit, onCheckIn }: Props) {
  const [burst, setBurst] = useState(false);
  const done = habit.completedToday;

  const handleCheckIn = () => {
    setBurst(true);
    onCheckIn(habit.id);
  };

  return (
    <li className={`flex items-center gap-4 px-4 py-5 transition-colors duration-300 sm:px-6 ${done ? "bg-green-50/50" : ""}`}>
      {/* The check-in control: a circle that fills in when you're done */}
      <motion.button
        type="button"
        onClick={handleCheckIn}
        disabled={done}
        whileTap={done ? undefined : { scale: 0.88 }}
        aria-label={done ? `${habit.title} completed` : `Check in ${habit.title}`}
        title={done ? undefined : "Check in"}
        className={`group relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 ${
          done
            ? "cursor-default border-green-600 bg-green-600 text-white"
            : "cursor-pointer border-gray-300 text-transparent hover:border-green-600 hover:bg-green-50 hover:text-green-600"
        }`}
      >
        {burst && (
          <motion.span
            aria-hidden="true"
            initial={{ scale: 1, opacity: 0.35 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            onAnimationComplete={() => setBurst(false)}
            className="absolute inset-0 rounded-full bg-green-600"
          />
        )}
        {done ? (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 18 }}
            className="flex"
          >
            <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
          </motion.span>
        ) : (
          <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
        )}
      </motion.button>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <Link to="/squad" className="truncate text-base font-semibold text-gray-900 hover:text-green-700">
            {habit.title}
          </Link>
          {habit.target && <span className="hidden truncate text-sm text-gray-500 sm:inline">{habit.target}</span>}
        </div>

        {done ? (
          <p className="mt-1 text-sm font-medium text-green-700">{doneMessage(habit.streak)}</p>
        ) : (
          <>
            <ProgressBar value={habit.currentDay} max={habit.totalDays} className="mt-2.5 max-w-xs" />
            <p className="mt-2 text-sm text-gray-600">
              Day {habit.currentDay} of {habit.totalDays} · Phase {habit.phase}
            </p>
          </>
        )}
      </div>

      <Streak days={habit.streak} />
    </li>
  );
}
