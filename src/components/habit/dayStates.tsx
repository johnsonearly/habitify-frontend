import { ArrowRight, Check, Minus, Pause } from "lucide-react";

import type { DayState, HabitDay } from "../../types";

/** Each state has its own shape as well as colour, and none of them is red: a gap isn't a failure. */
const STATES: Record<DayState, { label: string; className: string; icon?: typeof Check }> = {
  COMPLETED: { label: "done", className: "bg-green-600 text-white", icon: Check },
  MINIMUM: { label: "small version done", className: "border-2 border-green-600 bg-white text-green-700", icon: Check },
  PAUSED: { label: "paused", className: "bg-gray-100 text-gray-500", icon: Pause },
  SKIPPED: { label: "skipped", className: "bg-gray-200 text-gray-600", icon: Minus },
  RESCHEDULED: { label: "moved to another day", className: "bg-gray-200 text-gray-600", icon: ArrowRight },
  NO_RECORD: { label: "planned, nothing recorded", className: "border-2 border-gray-400" },
  UPCOMING: { label: "planned", className: "border-2 border-dashed border-gray-300" },
  REST: { label: "nothing planned", className: "bg-gray-100" },
  // Outside the habit's life there is nothing to mark, so the space stays empty.
  NOT_STARTED: { label: "before this habit started", className: "" },
  STOPPED: { label: "after this habit was stopped", className: "" },
};

export function DayMark({ state, size = "sm" }: { state: DayState; size?: "sm" | "md" }) {
  const { className, icon: Icon } = STATES[state];
  return (
    <span
      aria-hidden="true"
      className={`flex items-center justify-center rounded-full ${size === "sm" ? "h-5 w-5" : "h-7 w-7"} ${className}`}
    >
      {Icon && <Icon className={size === "sm" ? "h-3 w-3" : "h-4 w-4"} strokeWidth={3} />}
    </span>
  );
}

const LEGEND_ORDER: DayState[] = ["COMPLETED", "MINIMUM", "SKIPPED", "RESCHEDULED", "PAUSED", "NO_RECORD", "UPCOMING", "REST"];

/** Explains only the marks that are actually on screen. */
export function DayLegend({ days }: { days: HabitDay[] }) {
  const shown = LEGEND_ORDER.filter((state) => days.some((day) => day.state === state));
  const names: Partial<Record<DayState, string>> = { MINIMUM: "Small version", RESCHEDULED: "Moved", NO_RECORD: "No record", UPCOMING: "Planned" };
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
      {shown.map((state) => (
        <li key={state} className="flex items-center gap-1.5">
          <DayMark state={state} />
          {names[state] ?? STATES[state].label.charAt(0).toUpperCase() + STATES[state].label.slice(1)}
        </li>
      ))}
    </ul>
  );
}

export function DayStateLabel({ state }: { state: DayState }) {
  return <>{STATES[state].label}</>;
}
