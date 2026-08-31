import DashboardContent from "../../components/dashboard/DashboardContent";
import { useDashboard } from "../../hooks/useDashboard";

export default function DashboardPage() {
  const {
    user,
    habits,
    leaderboard,
    activities,
    stats,
    checkInHabit,
  } = useDashboard();

  return (
    <DashboardContent
      user={user}
      habits={habits}
      leaderboard={leaderboard}
      activities={activities}
      stats={stats}
      onCheckIn={checkInHabit}
    />
  );
}