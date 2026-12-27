import { DayMark, DayStateLabel } from "./dayStates";
import { formatDay } from "../../utils/date";
import type { HabitDay } from "../../types";

/** The last seven days at a glance. */
export default function WeekStrip({ days }: { days: HabitDay[] }) {
  return (
    <ol className="flex gap-1.5" aria-label="Last 7 days">
      {days.map((day) => (
        <li key={day.date}>
          <DayMark state={day.state} />
          <span className="sr-only">
            {formatDay(day.date)}: <DayStateLabel state={day.state} />
          </span>
        </li>
      ))}
    </ol>
  );
}
