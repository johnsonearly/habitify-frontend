import { useReducer } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

import ComingUp from "./ComingUp";
import FirstHabit from "./FirstHabit";
import FirstSteps from "./FirstSteps";
import HabitSection from "./HabitSection";
import Button from "./ui/Button";
import EmptyState from "./ui/EmptyState";
import PageHeader from "./ui/PageHeader";
import { InstallSuggestion } from "../app/InstallApp";
import InsightNote from "../progress/InsightNote";
import RecoveryCard from "../habit/RecoveryCard";
import SquadGlimpse from "./SquadGlimpse";
import { buttonClass } from "./ui/buttonStyles";
import RecentProgress from "../progress/RecentProgress";
import { firstStep } from "../../utils/firstStep";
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
  offerTour: boolean;
  onStartTour: () => void;
  onDeclineTour: () => void;
}

/** Sets the tone for the day. The numbers are next to the list itself. */
const todayMessage = (habits: HabitDTO[], today: HabitDTO[]) => {
  if (habits.length === 0) return "Let's start with one small habit.";
  if (habits.every((habit) => habit.paused)) return "You're taking a break. Come back whenever you like.";
  if (today.length === 0) return "Nothing planned today. Enjoy the break.";
  if (today.every((habit) => habit.completedToday)) return "All done for today. Nicely done.";
  if (today.every((habit) => habit.todayStatus)) return "That's everything for today.";
  if (today.some((habit) => habit.completedToday || habit.todayStatus === "MINIMUM")) return "Good going. Carry on when you're ready.";
  return today.length === 1 ? "One thing to do today." : "Start with the easy one.";
};

export default function DashboardContent({
  user,
  stats,
  habits,
  habitsLoading,
  habitsError,
  refetchHabits,
  actions,
  offerTour,
  onStartTour,
  onDeclineTour,
}: Props) {
  const firstName = user?.name?.trim().split(" ")[0];
  const today = habits.filter((habit) => habit.plannedToday);
  const isNew = !habitsLoading && !habitsError && habits.length === 0;
  const [, reread] = useReducer((n: number) => n + 1, 0); // "Got it" is remembered on the device, not in React
  const first = firstStep(user, habits);
  const allPaused = habits.length > 0 && habits.every((habit) => habit.paused);

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow={formatDashboardDate()}
        title={firstName ? `${getGreeting()}, ${firstName}` : getGreeting()}
        subtitle={habitsLoading ? "Getting your day ready..." : habitsError ? "" : todayMessage(habits, today)}
        action={
          // Someone new gets one clear button, in the empty list below.
          !isNew && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              {user && (
                <Link
                  to="/profile"
                  className="rounded text-sm text-gray-600 underline-offset-4 pointer-coarse:py-3 hover:text-gray-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
                >
                  Level {user.level} · {user.xp.toLocaleString()} XP
                </Link>
              )}
              <Link to="/create-habit" data-tour="add-habit" className={buttonClass("primary")}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add habit
              </Link>
            </div>
          )
        }
      />

      {stats?.focus && (
        <p className="-mt-4 max-w-2xl border-l-2 border-gray-300 pl-4 text-base text-gray-700 [overflow-wrap:anywhere]">
          This week's focus: <span className="font-semibold text-gray-900">{stats.focus}</span>
        </p>
      )}

      <div className="grid gap-10 lg:grid-cols-5">
        <div className="min-w-0 space-y-10 lg:col-span-3">
          {user && first ? (
            <FirstSteps key={first.kind} step={first} user={user} onShowAround={onStartTour} onClose={reread} />
          ) : (
            offerTour &&
            !habitsLoading &&
            !habitsError && (
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-gray-200/70 py-4">
                <p className="text-base text-gray-700">New here? We can show you around in under a minute.</p>
                <div className="flex gap-2">
                  <Button size="sm" onClick={onStartTour}>
                    Show me around
                  </Button>
                  <Button size="sm" className="border-transparent bg-transparent" onClick={onDeclineTour}>
                    No thanks
                  </Button>
                </div>
              </div>
            )
          )}
          <HabitSection
            heading="Today"
            habits={today}
            isLoading={habitsLoading}
            error={habitsError}
            onRetry={refetchHabits}
            actions={actions}
            showDone
            empty={
              isNew ? (
                <FirstHabit />
              ) : allPaused ? (
                <EmptyState
                  title="Everything is paused"
                  description="Nothing counts as missed while you're away."
                  action={
                    <Link to="/habits" className={buttonClass("secondary")}>
                      See my habits
                    </Link>
                  }
                />
              ) : (
                <EmptyState title="A free day" description="Nothing is planned for today." />
              )
            }
          />
          {/* Only on free days: otherwise today's list is what matters. */}
          {today.length === 0 && <ComingUp habits={habits} />}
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
            <SquadGlimpse />
            {/* Only once someone has found a use for the app. */}
            {user && user.xp > 0 && !first && <InstallSuggestion />}
          </div>
        )}
      </div>
    </div>
  );
}
