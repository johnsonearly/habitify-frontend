import { Link } from "react-router-dom";

import ComingUp from "./ComingUp";
import FirstHabit from "./FirstHabit";
import HabitSection from "./HabitSection";
import EmptyState from "./ui/EmptyState";
import PageHeader from "./ui/PageHeader";
import InsightNote from "../progress/InsightNote";
import RecoveryCard from "../habit/RecoveryCard";
import SquadGlimpse from "./SquadGlimpse";
import { buttonClass } from "./ui/buttonStyles";
import RecentProgress from "../progress/RecentProgress";
import { formatDashboardDate, getGreeting } from "../../utils/date";
import type { ApiError } from "../../api/errors";
import type { HabitActions } from "../../hooks/useHabitActions";
import type { DashboardStats, HabitDTO, UserProfileDTO } from "../../types";

interface Props {
  user: UserProfileDTO | null;
  stats: DashboardStats | null;
  habits: HabitDTO[];
  habitsLoading: boolean;
  habitsError: ApiError | null;
  refetchHabits: () => void;
  actions: HabitActions;
}

const todayMessage = (habits: HabitDTO[], today: HabitDTO[]) => {
  if (habits.length === 0) return "Nothing on your list yet. Let's fix that.";
  if (today.length === 0) return "Nothing planned today. Enjoy the break.";
  const small = today.filter((habit) => habit.todayStatus === "MINIMUM").length;
  const done = today.filter((habit) => habit.completedToday).length;
  const left = today.filter((habit) => !habit.todayStatus).length;
  if (done === today.length) return "All done for today. Nicely done.";
  if (left === 0) return "That's everything for today.";
  if (done + small === 0) return `${left} ${left === 1 ? "habit" : "habits"} planned today. Start with the easy one.`;
  return `${done + small} done, ${left} to go.`;
};

export default function DashboardContent({
  user,
  stats,
  habits,
  habitsLoading,
  habitsError,
  refetchHabits,
  actions,
}: Props) {
  const firstName = user?.name?.trim().split(" ")[0];
  const today = habits.filter((habit) => habit.plannedToday);

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow={formatDashboardDate()}
        title={firstName ? `${getGreeting()}, ${firstName}` : getGreeting()}
        subtitle={habitsLoading ? "Getting your day ready..." : habitsError ? "" : todayMessage(habits, today)}
        action={
          user && (
            <p className="flex items-center gap-3 text-sm text-gray-600">
              <span>
                Level <span className="font-semibold text-gray-900">{user.level}</span>
              </span>
              <span className="text-gray-300" aria-hidden="true">
                |
              </span>
              <span>
                <span className="font-semibold text-gray-900">{user.xp.toLocaleString()}</span> XP
              </span>
              <span className="text-gray-300" aria-hidden="true">
                |
              </span>
              <span>
                <span className="font-semibold text-gray-900">{user.totalPoints.toLocaleString()}</span> points
              </span>
            </p>
          )
        }
      />

      {stats?.focus && (
        <p className="-mt-4 max-w-2xl border-l-2 border-green-600 pl-4 text-base text-gray-700 [overflow-wrap:anywhere]">
          This week's focus: <span className="font-semibold text-gray-900">{stats.focus}</span>
        </p>
      )}

      <div className="grid gap-10 lg:grid-cols-5">
        <div className="min-w-0 space-y-10 lg:col-span-3">
          <HabitSection
            heading="Today"
            habits={today}
            isLoading={habitsLoading}
            error={habitsError}
            onRetry={refetchHabits}
            actions={actions}
            showDayProgress
            empty={
              habits.length === 0 ? (
                <FirstHabit />
              ) : (
                <EmptyState title="A free day" description="Nothing is planned for today. Your next session is under Coming up." />
              )
            }
          />
          <RecoveryCard habits={habits} actions={actions} />
        </div>

        {habits.length > 0 && (
          <div className="min-w-0 space-y-10 lg:col-span-2">
            {stats && <RecentProgress stats={stats} />}
            {stats?.reviewWeek && (
              <section className="flex flex-wrap items-center justify-between gap-3 border-y border-gray-200/70 py-4">
                <p className="text-base text-gray-700">Your last week is ready to look back on.</p>
                <Link to="/review" className={buttonClass("secondary", "sm")}>
                  See my week
                </Link>
              </section>
            )}
            {stats?.insight && <InsightNote insight={stats.insight} />}
            <ComingUp habits={habits} />
            <SquadGlimpse />
          </div>
        )}
      </div>
    </div>
  );
}
