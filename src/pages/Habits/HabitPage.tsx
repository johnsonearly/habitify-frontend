import HabitPageContent from "../../components/dashboard/HabitPageContent";
import { useHabitActions } from "../../hooks/useHabitActions";
import { useHabits } from "../../hooks/useHabits";

export default function HabitPage() {
  const { habits, isLoading, error, refetch } = useHabits();
  const actions = useHabitActions();

  return <HabitPageContent habits={habits} isLoading={isLoading} error={error} onRetry={refetch} actions={actions} />;
}
