import HabitSection from "./HabitSection";
import StatCard from "./StatCard";
import { Target, CheckCircle2, Flame } from "lucide-react";
import type {
  DashboardStats,
  Habit
} from "../../types";

interface Props {
  stats: DashboardStats;
  habits: Habit[];

  onCheckIn: (id: string) => void;
}

export default function HabitPageContent(
    {
        habits,
        stats,
        onCheckIn
    } :Props ){
    return(
        <div className="space-y-8">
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

         <HabitSection
                habits={habits}
                onCheckIn={onCheckIn}
              />
              </div>
    );
}