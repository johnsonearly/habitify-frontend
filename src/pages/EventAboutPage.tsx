import { Navigate, useParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import EventLanding from "../components/event/EventLanding";
import { themeOf } from "../components/event/themes";
import { usePublicEvents } from "../hooks/useLiveEvents";
import { isOver } from "../utils/events";

/** What an event is, for someone who has never heard of it. When there's nothing to tell, the event's own page says why. */
export default function EventAboutPage() {
  const { eventId = "" } = useParams();
  const { events, isLoading, refetch } = usePublicEvents();
  const event = events.find(({ id }) => id === eventId);
  const theme = themeOf(event?.theme);

  if (event && theme && !isOver(event)) return <EventLanding event={event} theme={theme} onChanged={refetch} />;
  if (!isLoading) return <Navigate to={`/events/${eventId}`} replace />;
  return (
    <div className="min-h-dvh bg-white">
      <Navbar />
      <p role="status" className="px-6 py-24 text-center text-gray-600">One moment...</p>
    </div>
  );
}
