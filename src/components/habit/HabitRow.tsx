import { useState } from "react";
import { motion } from "framer-motion";
import { Check, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";

import Streak from "../dashboard/ui/Streak";
import type { HabitDTO } from "../../types";

interface Props {
  habit: HabitDTO;
  /** Resolves true when the backend recorded a new check-in. */
  onCheckIn: (id: string) => Promise<boolean>;
  /** True while this habit's check-in request is in flight. */
  pending?: boolean;
}

const doneMessage = (streak: number) =>
  streak >= 3 ? `${streak} days running. See you tomorrow.` : "Done for today. Nice one.";

export default function HabitRow({ habit, onCheckIn, pending = false }: Props) {
  const [burst, setBurst] = useState(false);
  const done = habit.completedToday;

  const name = habit.title || habit.milestoneTitle || "Your habit";
  const phaseNumber = Number(habit.phase) + 1; // backend phase is a 0-based index sent as text

  const handleCheckIn = async () => {
    // Only celebrate once the backend confirms a new check-in.
    if (await onCheckIn(habit.habitId)) setBurst(true);
  };

  return (
    <li className={`flex items-center gap-4 px-4 py-5 transition-colors duration-300 sm:px-6 ${done ? "bg-green-50/50" : ""}`}>
      {/* The check-in control: a circle that fills in when you're done */}
      <motion.button
        type="button"
        onClick={handleCheckIn}
        disabled={done || pending}
        aria-busy={pending}
        whileTap={done || pending ? undefined : { scale: 0.88 }}
        aria-label={done ? `${name} completed` : `Check in ${name}`}
        title={done ? undefined : pending ? "Checking in..." : "Check in"}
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
        {pending ? (
          <LoaderCircle className="h-5 w-5 animate-spin text-green-600" aria-hidden="true" />
        ) : done ? (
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
            {name}
          </Link>
          {habit.target && <span className="hidden truncate text-sm text-gray-500 sm:inline">{habit.target}-day goal</span>}
        </div>

        {done ? (
          <p className="mt-1 text-sm font-medium text-green-700">{doneMessage(habit.streak)}</p>
        ) : (
          <p className="mt-1 truncate text-sm text-gray-600">
            {habit.milestoneTitle ? `Phase ${phaseNumber} · ${habit.milestoneTitle}` : habit.description}
          </p>
        )}
      </div>

      <Streak days={habit.streak} />
    </li>
  );
}
