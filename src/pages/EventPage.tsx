import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";

import Art from "../components/event/Art";
import EntryScreen from "../components/event/EntryScreen";
import EventNav from "../components/event/EventNav";
import Game from "../components/event/Game";
import SoundButton from "../components/event/SoundButton";
import { gameButton } from "../components/event/gameStyles";
import { isPlace } from "../components/event/places";
import { themeOf } from "../components/event/themes";
import LoadError from "../components/dashboard/ui/LoadError";
import { useLiveEvents } from "../hooks/useLiveEvents";
import { isSignedIn } from "../utils/session";

/** One event, a world of its own: visitors see the title screen, members play here. */
export default function EventPage() {
  const { eventId = "", place } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation() as { state: { habitId?: string; welcome?: boolean } | null };
  const [signedIn] = useState(isSignedIn);
  const { events, isLoading, error, refetch } = useLiveEvents();
  const event = events.find(({ id }) => id === eventId);
  const theme = themeOf(event?.theme) ?? themeOf("huss")!;
  const [arrived] = useState(state?.welcome === true); // for as long as they look around
  const participation = event?.participation ?? null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [place]);

  const settle = () => {
    if (state) navigate(".", { replace: true, state: null }); // so a reload doesn't ask it again
  };

  if (!isPlace(place)) return <Navigate to={`/events/${eventId}`} replace />;

  return (
    <div className={`${theme.className} min-h-dvh bg-night`}>
      <header className="sticky top-0 z-20 bg-night text-white">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5">
          <Link
            to={signedIn ? "/dashboard" : "/"}
            className="flex h-11 items-center gap-2 rounded text-lg font-bold focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>
              <span className="sr-only">Back to </span>Squad<span className="text-lime">Up</span>
            </span>
          </Link>
          {event && participation && <EventNav eventId={event.id} name={event.name} />}
          <div className="flex items-center gap-3">
            {participation && event?.status === "ACTIVE" && (
              <p className="flex h-11 items-center rounded-lg bg-dusk px-3 text-sm font-semibold whitespace-nowrap tabular-nums md:max-lg:hidden">
                {participation.xpEarned} XP
              </p>
            )}
            <SoundButton />
          </div>
        </div>
      </header>

      <main className={participation ? "pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0" : ""}>
        {event && participation ? (
          <Game
            key={event.id}
            event={event}
            participation={participation}
            theme={theme}
            place={place}
            arrived={arrived}
            newHabitId={state?.habitId}
            onSettled={settle}
            onChanged={refetch}
          />
        ) : event ? (
          <EntryScreen
            event={event}
            theme={theme}
            signedIn={signedIn}
            onChanged={refetch}
          />
        ) : (
          <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-16 text-center text-white">
            <Art parts={theme.art.mascot(isLoading ? "ready" : "resting")} className="h-44" />
            {isLoading ? (
              <p role="status" className="mt-8 font-game text-xl uppercase">
                On the way to town...
              </p>
            ) : error ? (
              <div className="mt-8 w-full rounded-xl bg-white text-night">
                <LoadError title="We couldn't get there" error={error} onRetry={refetch} />
              </div>
            ) : (
              <>
                <h1 className="game-title mt-8 text-4xl text-sun [--edge:#a85d00]">Nobody's here.</h1>
                <p className="mt-5 text-lg leading-relaxed">This event isn't running. Your habits don't need it, though: any day is a good day to show up.</p>
                <Link to={signedIn ? "/dashboard" : "/"} className={`mt-8 ${gameButton("lime")}`}>
                  {signedIn ? "Back to my habits" : "See what SquadUp is"}
                </Link>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
