import { useState } from "react";
import Navbar from "./Navbar";
import StatCard from "./StatCard";
import HabitSection from "./HabitSection";
import SquadActivity from "./SquadActivity";
import Leaderboard from "./Leaderboard";
import { Target, CheckCircle2, Flame } from "lucide-react";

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

export default function DashboardContent({
  user,
  stats,
  habits,
  leaderboard,
  activities,
  onCheckIn,
}: Props) {
  // 1. Manage habit selection state
  const [selectedHabitId, setSelectedHabitId] = useState<string>(
    habits[0]?.id || ""
  );

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-8">
      <Navbar userName={user.name} />

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Active Habits */}
        <StatCard
          title="Active Habits"
          value={stats.activeHabits}
          icon={<Target className="h-5 w-5" />}
          accentColor="blue"
          description="Currently tracking"
        />

        {/* Checked In Today / Active Habits Ratio */}
        <StatCard
          title="Checked In Today"
          value={stats.checkedInToday}
          subValue={stats.activeHabits}
          icon={<CheckCircle2 className="h-5 w-5" />}
          accentColor="emerald"
          description={`${Math.round(
            (stats.checkedInToday / (stats.activeHabits || 1)) * 100
          )}% completed`}
        />

        {/* Total Points */}
        <StatCard
          title="Total Points"
          value={stats.totalPoints.toLocaleString()}
          icon={<Flame className="h-5 w-5" />}
          accentColor="amber"
          trend={{ label: "+150 pts today", isPositive: true }}
        />
      </section>

      <HabitSection habits={habits} onCheckIn={onCheckIn} />

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 2. Pass down habits, selectedHabitId, and onHabitChange */}
        <SquadActivity
          activities={activities}
          habits={habits}
          selectedHabitId={selectedHabitId}
          onHabitChange={setSelectedHabitId}
        />

        <Leaderboard members={leaderboard} />
      </section>
    </div>
  );
}