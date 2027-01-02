import { useCallback, useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import DashboardContent from "../../components/dashboard/DashboardContent";
import Tour from "../../components/tour/Tour";
import { tourSteps } from "../../components/tour/tourSteps";
import { stillToSee, useFinishGuide } from "../../hooks/useGuide";
import { useHabitActions } from "../../hooks/useHabitActions";
import { useTodaysHabits } from "../../hooks/useHabits";
import { useLiveEvents } from "../../hooks/useLiveEvents";
import { useStats } from "../../hooks/useStats";
import { useUser } from "../../hooks/useUser";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { state } = useLocation() as { state: { tour?: boolean } | null };
  const { user } = useUser();
  const { habits, isLoading, error, refetch } = useTodaysHabits();
  const { stats, isLoading: statsLoading } = useStats();
  const { events, refetch: refetchEvents } = useLiveEvents();
  const actions = useHabitActions();
  const finishGuide = useFinishGuide();

  // Asked for from the welcome page or Settings.
  const [tour, setTour] = useState(state?.tour === true);
  useEffect(() => {
    if (state?.tour) navigate(".", { replace: true, state: null }); // so a reload doesn't start it again
  }, [state, navigate]);

  const startTour = useCallback(() => setTour(true), []);
  const endTour = useCallback(() => {
    setTour(false);
    finishGuide("TOUR");
  }, [finishGuide]);

  const ready = !isLoading && !error;
  const isNew = ready && habits.length === 0 && stillToSee(user, "WELCOME");
  if (isNew) return <Navigate to="/welcome" replace />;

  return (
    <>
      <DashboardContent
        user={user}
        stats={stats}
        events={events}
        onEventsChanged={refetchEvents}
        habits={habits}
        habitsLoading={isLoading}
        habitsError={error}
        refetchHabits={refetch}
        actions={actions}
        offerTour={!tour && stillToSee(user, "TOUR")}
        onStartTour={startTour}
        onDeclineTour={endTour}
      />
      {tour && ready && !statsLoading && <Tour steps={tourSteps(habits)} onClose={endTour} />}
    </>
  );
}
