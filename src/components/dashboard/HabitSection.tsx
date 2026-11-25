import { Link } from "react-router-dom";
import { Sprout, TriangleAlert } from "lucide-react";

import DailyProgress from "./DailyProgress";
import Button from "./ui/Button";
import EmptyState from "./ui/EmptyState";
import Panel from "./ui/Panel";
import SectionHeading from "./ui/SectionHeading";
import { buttonClass } from "./ui/buttonStyles";
import HabitRow from "../habit/HabitRow";
import type { ApiError } from "../../api/errors";
import type { HabitDTO } from "../../types";

interface Props {
  habits: HabitDTO[];
  isLoading?: boolean;
  error?: ApiError | null;
  onRetry?: () => void;
  onCheckIn: (id: string) => Promise<boolean>;
  checkingInId?: string | null;
  heading?: string;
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
  isLoading = false,
  error = null,
  onRetry,
  onCheckIn,
  checkingInId = null,
  heading = "Today",
}: Props) {
  const done = habits.filter((habit) => habit.completedToday).length;
  const showList = !isLoading && !error && habits.length > 0;

  return (
    <section>
      <SectionHeading title={heading} meta={showList && `${done} of ${habits.length} done`} />

      {showList && (
        <div className="mb-4">
          <DailyProgress done={done} total={habits.length} />
        </div>
      )}

      <Panel>
        {isLoading ? (
          <LoadingRows />
        ) : error ? (
          <EmptyState
            icon={TriangleAlert}
            title="We couldn't load your habits"
            description={error.message}
            action={
              error.kind === "unauthenticated" ? (
                <Link to="/signin" className={buttonClass("primary")}>
                  Sign in
                </Link>
              ) : (
                <Button variant="primary" onClick={onRetry}>
                  Try again
                </Button>
              )
            }
          />
        ) : habits.length > 0 ? (
          <ul className="divide-y divide-gray-100">
            {habits.map((habit, index) => (
              <HabitRow
                key={habit.habitId ?? index}
                habit={habit}
                onCheckIn={onCheckIn}
                pending={checkingInId === habit.habitId}
              />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={Sprout}
            title="Nothing on your habit list yet"
            description="Let's start with one small win. Pick something you can do in five minutes and we'll build from there."
            action={
              <Link to="/create-habit" className={buttonClass("primary")}>
                Set my first goal
              </Link>
            }
          />
        )}
      </Panel>
    </section>
  );
}
