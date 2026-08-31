import {
  BookOpen,
  CheckCircle2,
  Flame,
} from "lucide-react";
import type { Habit } from "../../types";
import { Link } from "react-router-dom";

interface Props {
  habit: Habit;
  onCheckIn: (id: string) => void;
}

export default function HabitCard({ habit, onCheckIn }: Props) {
  const progress = Math.min(
    (habit.currentDay / habit.totalDays) * 100,
    100
  );

  return (
    <article className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md">
      
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
            <BookOpen size={20} />
          </div>

          <div className="min-w-0">
            <Link to="/squad">
              <h3 className="truncate text-base font-semibold text-gray-900 transition-colors group-hover:text-green-700">
                {habit.title}
              </h3>
            </Link>

            <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-gray-400">
              {habit.category}
            </p>
          </div>
        </div>

        {/* Streak */}
        <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1 text-orange-600">
          <Flame size={15} />
          <span className="text-xs font-semibold">
            {habit.streak}d
          </span>
        </div>
      </div>

      {/* Goal */}
      <div className="mt-5">
        <p className="text-sm text-gray-600">
          {habit.target}
        </p>
      </div>

      {/* Progress */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-gray-500">
            Progress
          </span>

          <span className="font-semibold text-gray-700">
            {habit.currentDay}/{habit.totalDays}
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-green-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-2 flex justify-between text-xs text-gray-400">
          <span>Day {habit.currentDay}</span>
          <span>Phase {habit.phase}</span>
        </div>
      </div>

      {/* Action */}
      <button
        type="button"
        disabled={habit.completedToday}
        onClick={() => onCheckIn(habit.id)}
        className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
          habit.completedToday
            ? "cursor-default border border-green-100 bg-green-50 text-green-700"
            : "bg-green-600 text-white hover:bg-green-700 active:scale-[0.98]"
        }`}
      >
        <CheckCircle2 size={17} />

        {habit.completedToday
          ? "Completed today"
          : "Check in"}
      </button>
    </article>
  );
}