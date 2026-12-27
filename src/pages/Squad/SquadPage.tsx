import { useSearchParams } from "react-router-dom";

import SquadPageContent from "./SquadPageContent";
import { useHabits } from "../../hooks/useHabits";
import { useSquads } from "../../hooks/useSquads";

export default function SquadPage() {
  const [params] = useSearchParams();
  const squads = useSquads();
  const habits = useHabits();

  return (
    <SquadPageContent
      squads={squads.squads}
      habits={habits.habits}
      isLoading={squads.isLoading || habits.isLoading}
      error={squads.error ?? habits.error}
      onRetry={() => {
        void squads.refetch();
        void habits.refetch();
      }}
      initialHabitId={params.get("habit")}
      initialCode={params.get("code") ?? ""}
    />
  );
}
