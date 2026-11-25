import HabitPageContent from "../../components/dashboard/HabitPageContent";
import { useDashboard } from "../../hooks/useDashboard";

export default function HabitPage() {
  const { habits, habitsLoading, habitsError, refetchHabits, stats, checkIn, checkingInId } = useDashboard();

  return (
    <HabitPageContent
      habits={habits}
      isLoading={habitsLoading}
      error={habitsError}
      onRetry={refetchHabits}
      stats={stats}
      onCheckIn={checkIn}
      checkingInId={checkingInId}
    />
  );
}
