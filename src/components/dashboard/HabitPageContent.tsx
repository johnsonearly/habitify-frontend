import { Link } from "react-router-dom";

import HabitSection from "./HabitSection";
import PageHeader from "./ui/PageHeader";
import { buttonClass } from "./ui/buttonStyles";
import type { ApiError } from "../../api/errors";
import type { DashboardStats, HabitDTO } from "../../types";

interface Props {
  stats: DashboardStats;
  habits: HabitDTO[];
  isLoading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  onCheckIn: (id: string) => Promise<boolean>;
  checkingInId: string | null;
}

export default function HabitPageContent({ habits, stats, isLoading, error, onRetry, onCheckIn, checkingInId }: Props) {
  return (
    <div className="space-y-10">
      <PageHeader
        title="Your habits"
        subtitle={
          isLoading
            ? "Getting your habits ready..."
            : `${stats.activeHabits} on the go, ${stats.checkedInToday} checked in today. ${stats.totalPoints.toLocaleString()} points and counting.`
        }
        action={
          <Link to="/create-habit" className={buttonClass("secondary")}>
            New habit
          </Link>
        }
      />

      <HabitSection
        habits={habits}
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        onCheckIn={onCheckIn}
        checkingInId={checkingInId}
        heading="Everything you're building"
      />
    </div>
  );
}
