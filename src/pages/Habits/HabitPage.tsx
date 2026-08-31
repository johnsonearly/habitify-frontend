import HabitPageContent from "../../components/dashboard/HabitPageContent";
import { useDashboard } from "../../hooks/useDashboard";

export default function HabitPage() {
  const {

    habits,
    stats,
    checkInHabit,
  } = useDashboard();

  return (
    <HabitPageContent
      
      habits={habits}
      stats={stats}
      onCheckIn={checkInHabit}
    />
  );
}