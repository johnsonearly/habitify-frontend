import { Link } from "react-router-dom";

import HabitSection from "./HabitSection";
import PageHeader from "./ui/PageHeader";
import { buttonClass } from "./ui/buttonStyles";
import type { DashboardStats, Habit } from "../../types";

interface Props {
  stats: DashboardStats;
  habits: Habit[];
  onCheckIn: (id: string) => void;
}

export default function HabitPageContent({ habits, stats, onCheckIn }: Props) {
  return (
    <div className="space-y-10">
      <PageHeader
        title="Your habits"
        subtitle={`${stats.activeHabits} on the go, ${stats.checkedInToday} checked in today. ${stats.totalPoints.toLocaleString()} points and counting.`}
        action={
          <Link to="/create-habit" className={buttonClass("secondary")}>
            New habit
          </Link>
        }
      />

      <HabitSection habits={habits} onCheckIn={onCheckIn} heading="Everything you're building" />
    </div>
  );
}
