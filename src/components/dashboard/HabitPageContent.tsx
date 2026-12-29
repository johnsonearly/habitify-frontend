import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

import FirstHabit from "./FirstHabit";
import HabitSection from "./HabitSection";
import PageHeader from "./ui/PageHeader";
import { buttonClass } from "./ui/buttonStyles";
import type { ApiError } from "../../api/errors";
import type { HabitActions } from "../../hooks/useHabitActions";
import type { HabitDTO } from "../../types";

interface Props {
  habits: HabitDTO[];
  isLoading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  actions: HabitActions;
}

const subtitle = (habits: HabitDTO[]) => {
  const planned = habits.filter((habit) => habit.plannedToday).length;
  if (habits.length === 0) return "Plan something small and see how it goes.";
  const paused = habits.filter((habit) => habit.paused).length;
  return `${habits.length - paused} on the go, ${planned} planned today${paused > 0 ? `, ${paused} paused` : ""}.`;
};

export default function HabitPageContent({ habits, isLoading, error, onRetry, actions }: Props) {
  return (
    <div className="space-y-10">
      <PageHeader
        title="Your habits"
        subtitle={isLoading ? "Getting your habits ready..." : error ? "" : subtitle(habits)}
        action={
          (isLoading || error || habits.length > 0) && (
            <Link to="/create-habit" className={buttonClass("primary")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add habit
            </Link>
          )
        }
      />

      <HabitSection
        heading="Everything you're building"
        habits={habits}
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        actions={actions}
        empty={<FirstHabit />}
        detailed
      />
    </div>
  );
}
