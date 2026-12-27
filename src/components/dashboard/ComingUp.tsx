import { Link } from "react-router-dom";

import Panel from "./ui/Panel";
import SectionHeading from "./ui/SectionHeading";
import { formatDay, todayIso } from "../../utils/date";
import type { HabitDTO } from "../../types";

const MAX_SHOWN = 4;

/** The next planned day for habits that have nothing left to do today. */
export default function ComingUp({ habits }: { habits: HabitDTO[] }) {
  const today = todayIso();
  const upcoming = habits
    .filter((habit) => habit.nextDate && habit.nextDate !== today)
    .sort((a, b) => a.nextDate!.localeCompare(b.nextDate!))
    .slice(0, MAX_SHOWN);
  if (upcoming.length === 0) return null;

  return (
    <section>
      <SectionHeading title="Coming up" />
      <Panel>
        <ul className="divide-y divide-gray-100">
          {upcoming.map((habit) => (
            <li key={habit.habitId} className="flex items-baseline justify-between gap-4 px-5 py-3.5 sm:px-6">
              <Link to={`/habits/${habit.habitId}`} className="truncate font-medium text-gray-900 hover:text-green-700">
                {habit.title}
              </Link>
              <span className="shrink-0 text-sm text-gray-600 first-letter:uppercase">{formatDay(habit.nextDate!)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </section>
  );
}
