import type { ReactNode } from "react";

import DailyProgress from "./DailyProgress";
import LoadError from "./ui/LoadError";
import Panel from "./ui/Panel";
import SectionHeading from "./ui/SectionHeading";
import HabitRow from "../habit/HabitRow";
import type { ApiError } from "../../api/errors";
import type { HabitActions } from "../../hooks/useHabitActions";
import type { HabitDTO } from "../../types";

interface Props {
  habits: HabitDTO[];
  isLoading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  actions: HabitActions;
  heading: string;
  /** What to show when there are no rows. */
  empty: ReactNode;
  /** Adds the schedule, last week and next day to each row. */
  detailed?: boolean;
  /** Shows how far through today's habits the user is. */
  showDayProgress?: boolean;
}

/** Placeholder rows keep the panel the same height while habits load. */
const LoadingRows = () => (
  <ul className="divide-y divide-gray-100" aria-busy="true" aria-label="Loading your habits">
    {[0, 1, 2].map((i) => (
      <li key={i} className="flex items-center gap-4 px-4 py-5 sm:px-6">
        <span className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-gray-100" />
        <div className="flex-1 space-y-2">
          <span className="block h-4 w-40 animate-pulse rounded bg-gray-100" />
          <span className="block h-3 w-56 max-w-full animate-pulse rounded bg-gray-100" />
        </div>
      </li>
    ))}
  </ul>
);

export default function HabitSection({
  habits,
  isLoading,
  error,
  onRetry,
  actions,
  heading,
  empty,
  detailed = false,
  showDayProgress = false,
}: Props) {
  const done = habits.filter((habit) => habit.completedToday).length;
  const showProgress = showDayProgress && !isLoading && !error && habits.length > 0;

  return (
    <section>
      <SectionHeading title={heading} meta={showProgress && `${done} of ${habits.length} done`} />

      {showProgress && (
        <div className="mb-4">
          <DailyProgress done={done} total={habits.length} />
        </div>
      )}

      <Panel className="overflow-hidden">
        {isLoading ? (
          <LoadingRows />
        ) : error ? (
          <LoadError title="We couldn't load your habits" error={error} onRetry={onRetry} />
        ) : habits.length > 0 ? (
          <ul className="divide-y divide-gray-100">
            {habits.map((habit) => (
              <HabitRow key={habit.habitId} habit={habit} actions={actions} detailed={detailed} />
            ))}
          </ul>
        ) : (
          empty
        )}
      </Panel>
    </section>
  );
}
