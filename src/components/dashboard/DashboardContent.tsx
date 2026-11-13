import { useState } from "react";

import HabitSection from "./HabitSection";
import Leaderboard from "./Leaderboard";
import SquadActivity from "./SquadActivity";
import PageHeader from "./ui/PageHeader";
import Streak from "./ui/Streak";
import { formatDashboardDate, getGreeting } from "../../utils/date";
import type {
  DashboardStats,
  Habit,
  LeaderboardMember,
  SquadActivity as SquadActivityType,
  User,
} from "../../types";

interface Props {
  user: User | null;
  stats: DashboardStats;
  habits: Habit[];
  leaderboard: LeaderboardMember[];
  activities: SquadActivityType[];
  onCheckIn: (id: string) => void;
}

const todayMessage = (done: number, total: number) => {
  if (total === 0) return "Nothing on your list yet. Let's fix that.";
  if (done === total) return "All done for today. Nicely done.";
  if (done === 0) return `${total} ${total === 1 ? "habit" : "habits"} to check in today. Start with the easy one.`;
  return `${done} down, ${total - done} to go.`;
};

export default function DashboardContent({ user, stats, habits, leaderboard, activities, onCheckIn }: Props) {
  const [selectedHabitId, setSelectedHabitId] = useState<string>(habits[0]?.id || "");

  if (!user) {
    return <p className="text-base text-gray-600">Getting your day ready...</p>;
  }

  return (
    <div className="space-y-12">
      <PageHeader
        eyebrow={formatDashboardDate()}
        title={`${getGreeting()}, ${user.name}`}
        subtitle={todayMessage(
          habits.filter((habit) => habit.completedToday).length,
          habits.length,
        )}
        action={
          <p className="flex items-center gap-3 text-sm text-gray-600">
            <Streak days={user.streak} label />
            <span className="text-gray-300" aria-hidden="true">
              |
            </span>
            <span>
              <span className="font-semibold text-gray-900">{stats.totalPoints.toLocaleString()}</span> points
            </span>
          </p>
        }
      />

      <HabitSection habits={habits} onCheckIn={onCheckIn} />

      <div className="grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SquadActivity
            activities={activities}
            habits={habits}
            selectedHabitId={selectedHabitId}
            onHabitChange={setSelectedHabitId}
          />
        </div>

        <div className="lg:col-span-2">
          <Leaderboard members={leaderboard} />
        </div>
      </div>
    </div>
  );
}
