import DashboardContent from "../../components/dashboard/DashboardContent";
import { useHabitActions } from "../../hooks/useHabitActions";
import { useHabits } from "../../hooks/useHabits";
import { useStats } from "../../hooks/useStats";
import { useUser } from "../../hooks/useUser";

export default function DashboardPage() {
  const { user } = useUser();
  const { habits, isLoading, error, refetch } = useHabits();
  const { stats } = useStats();
  const actions = useHabitActions();

  return (
    <DashboardContent
      user={user}
      stats={stats}
      habits={habits}
      habitsLoading={isLoading}
      habitsError={error}
      refetchHabits={refetch}
      actions={actions}
    />
  );
}
