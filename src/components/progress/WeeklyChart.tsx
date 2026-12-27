import { formatShortDate } from "../../utils/date";
import type { HabitWeek } from "../../types";

/** Completed sessions out of planned ones, week by week. Bar height is the week's completion rate. */
export default function WeeklyChart({ weeks }: { weeks: HabitWeek[] }) {
  // Weeks before the first habit have nothing to say.
  const firstUsed = weeks.findIndex((week) => week.progress.planned > 0);
  if (firstUsed === -1) {
    return <p className="text-sm text-gray-600">Your weeks will build up here once a planned day has passed.</p>;
  }

  return (
    <ol className="flex gap-2 sm:gap-3">
      {weeks.slice(firstUsed).map(({ weekStart, progress }, index, shown) => {
        const { planned, completed } = progress;
        const rate = planned > 0 ? (completed / planned) * 100 : 0;
        const label = index === shown.length - 1 ? "This week" : formatShortDate(weekStart);
        const summary = planned > 0 ? `${completed} of ${planned} planned, ${Math.round(rate)}%` : "Nothing planned";
        return (
          <li
            key={weekStart}
            tabIndex={0}
            className="group relative flex max-w-16 flex-1 flex-col items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-600"
          >
            <span className="mb-1.5 text-xs tabular-nums text-gray-600" aria-hidden="true">
              {planned > 0 ? `${completed}/${planned}` : "–"}
            </span>
            <span className="flex h-24 w-5 items-end overflow-hidden rounded-t bg-gray-100" aria-hidden="true">
              <span className="w-full rounded-t bg-green-600" style={{ height: `${rate}%` }} />
            </span>
            <span className="mt-1.5 text-center text-xs leading-tight text-gray-500" aria-hidden="true">
              {label}
            </span>
            <span className="sr-only">
              {label}: {summary}
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs text-white group-hover:block group-focus-visible:block group-first:left-0 group-last:right-0"
            >
              {summary}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
