import { Flame } from "lucide-react";

interface HabitProgressItemProps {
  title: string;
  currentDay: number;
  totalDays: number;
  phase: number;
  streak: number;
  color: string;
}

export default function HabitProgressItem({
  title,
  currentDay,
  totalDays,
  phase,
  streak,
  color,
}: HabitProgressItemProps) {
  return (
    <div className="flex items-start  justify-between py-4 border-b border-gray-700 last:border-none">
      <div className="flex items-start gap-3">
        {/* Indicator */}
        <span
          className="mt-2 h-3 w-3 rounded-full"
          style={{ backgroundColor: color }}
        />

        <div>
          <h4 className="text-lg font-semibold text-black leading-none">
            {title}
          </h4>

          <p className="mt-2 text-sm text-gray-400">
            Day {currentDay} of {totalDays} • Phase {phase}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 text-orange-400">
        <Flame size={16} fill="currentColor" strokeWidth={1.8} />
        <span className="text-sm font-medium">{streak}d</span>
      </div>
    </div>
  );
}