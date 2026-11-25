import { useState } from "react";

import HabitSection from "./HabitSection";
import Leaderboard from "./Leaderboard";
import SquadActivity from "./SquadActivity";
import PageHeader from "./ui/PageHeader";
import { formatDashboardDate, getGreeting } from "../../utils/date";
import type { ApiError } from "../../api/errors";
import type {
  HabitDTO,
  LeaderboardMember,
  SquadActivity as SquadActivityType,
  UserProfileDTO,
} from "../../types";

interface Props {
  user: UserProfileDTO | null;
  habits: HabitDTO[];
  habitsLoading: boolean;
  habitsError: ApiError | null;
  refetchHabits: () => void;
  leaderboard: LeaderboardMember[];
  activities: SquadActivityType[];
  onCheckIn: (id: string) => Promise<boolean>;
  checkingInId: string | null;
}

const todayMessage = (done: number, total: number) => {
  if (total === 0) return "Nothing on your list yet. Let's fix that.";
  if (done === total) return "All done for today. Nicely done.";
  if (done === 0) return `${total} ${total === 1 ? "habit" : "habits"} to check in today. Start with the easy one.`;
  return `${done} down, ${total - done} to go.`;
};

export default function DashboardContent({
  user,
  habits,
  habitsLoading,
  habitsError,
  refetchHabits,
  leaderboard,
  activities,
  onCheckIn,
  checkingInId,
}: Props) {
  const [chosenHabitId, setChosenHabitId] = useState("");
  const selectedHabitId = chosenHabitId || habits[0]?.habitId || "";
  const firstName = user?.name?.trim().split(" ")[0];
  const done = habits.filter((habit) => habit.completedToday).length;

  return (
    <div className="space-y-12">
      <PageHeader
        eyebrow={formatDashboardDate()}
        title={firstName ? `${getGreeting()}, ${firstName}` : getGreeting()}
        subtitle={habitsLoading ? "Getting your day ready..." : habitsError ? "" : todayMessage(done, habits.length)}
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

      <HabitSection
        habits={habits}
        isLoading={habitsLoading}
        error={habitsError}
        onRetry={refetchHabits}
        onCheckIn={onCheckIn}
        checkingInId={checkingInId}
      />

      <div className="grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SquadActivity
            activities={activities}
            habits={habits.map((habit) => ({ id: habit.habitId, title: habit.title || habit.milestoneTitle || "Your habit" }))}
            selectedHabitId={selectedHabitId}
            onHabitChange={setChosenHabitId}
          />
        </div>

        <div className="lg:col-span-2">
          <Leaderboard members={leaderboard} />
        </div>
      </div>
    </div>
  );
}
