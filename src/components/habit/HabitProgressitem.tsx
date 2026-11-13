import Streak from "../dashboard/ui/Streak";
import ProgressBar from "../dashboard/ui/ProgressBar";

interface HabitProgressItemProps {
  title: string;
  currentDay: number;
  totalDays: number;
  phase: number;
  streak: number;
}

export default function HabitProgressItem({ title, currentDay, totalDays, phase, streak }: HabitProgressItemProps) {
  return (
    <li className="px-4 py-4 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="truncate text-base font-semibold text-gray-900">{title}</h3>
        <Streak days={streak} label />
      </div>

      <ProgressBar value={currentDay} max={totalDays} className="mt-3" />

      <p className="mt-2 text-sm text-gray-600">
        Day {currentDay} of {totalDays} · Phase {phase}
      </p>
    </li>
  );
}
