import { AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import CreateHabitFlow from "../components/createhabit/CreateHabitFlow";
import CreateHabitNavbar from "../components/createhabit/CreateHabitNavbar";
import MissionBuilder from "../components/event/build/MissionBuilder";
import Button from "../components/dashboard/ui/Button";
import Dialog from "../components/dashboard/ui/Dialog";
import { buttonClass } from "../components/dashboard/ui/buttonStyles";
import { toApiError } from "../api/errors";
import { useCreateHabit } from "../hooks/useSaveHabit";
import { useFinishGuide } from "../hooks/useGuide";
import { useHabits } from "../hooks/useHabits";
import { useLiveEvents } from "../hooks/useLiveEvents";
import { recordOnce } from "../api/services/notifications.service";
import { clearDraft, readDraft, saveDraft, type HabitDraft } from "../utils/habitDraft";
import { forgetEvent, intendedEvent } from "../utils/eventIntent";
import { canJoin } from "../utils/events";
import { themeOf } from "../components/event/themes";
import { currentUsername, isSignedIn } from "../utils/session";
import { clearStarterHabit } from "../utils/starterHabit";
import type { LiveEvent } from "../types";

/** Open to everyone. An account is only needed to save, and the answers are kept while someone gets one. */
const CreateHabitPage = () => {
  const navigate = useNavigate();
  const { habits, isLoading } = useHabits(isSignedIn());
  const finishGuide = useFinishGuide();
  const { create, isSaving, error, clearError } = useCreateHabit();

  const [kept, setKept] = useState(() => readDraft(currentUsername()));
  const [round, setRound] = useState(0); // a new key gives the form a clean start
  const [eventId, setEventId] = useState(intendedEvent); // they came here to join it
  const { events, isLoading: eventsLoading } = useLiveEvents();
  const event = events.find((one) => one.id === eventId && (one.participation ? one.participation.canChoose || one.participation.needsHabit : canJoin(one)));
  // On the way into an event this is its first scene. Once it's open it stays: joining is the last thing that happens there.
  const [way, setWay] = useState<LiveEvent | null>(null);
  if (event && !event.participation && !way) setWay(event);
  const theme = themeOf(way?.theme);
  const [askToSignIn, setAskToSignIn] = useState(false);
  // Whose answers these are, even if their session ends halfway.
  const [owner] = useState(() => currentUsername() ?? kept?.owner ?? null);
  const hasDraft = useRef(kept !== null);

  // Signed-in people can save right away, so theirs is only kept once there is a draft to keep up to date.
  const handleChange = useCallback((draft: HabitDraft) => {
    if (draft.plan.title.trim() === "" && !draft.focus) return;
    if (hasDraft.current || !isSignedIn()) saveDraft(draft, owner);
  }, [owner]);

  // For the measures in the backend's docs/METRICS.md. Visitors without an account aren't followed.
  const isFirst = isSignedIn() && !isLoading && habits.length === 0;
  useEffect(() => {
    if (isFirst) recordOnce("ONBOARDING_STARTED");
  }, [isFirst]);

  const signInFirst = (draft: HabitDraft) => {
    hasDraft.current = true;
    saveDraft(draft, owner, true);
    setAskToSignIn(true);
  };

  const handleSave = async (draft: HabitDraft) => {
    if (!isSignedIn()) return signInFirst(draft);
    // Another account can sign in from a second tab. Never save one person's plan under the other's name.
    if (owner && currentUsername() !== owner) {
      toast.error("Someone else is signed in now. Sign in as yourself to save this plan.");
      return;
    }
    let habit;
    try {
      habit = await create({ plan: draft.plan, withStages: draft.withStages });
    } catch (failure) {
      if (toApiError(failure).kind === "unauthenticated") signInFirst(draft);
      return; // the form shows `error` and keeps everything the user entered
    }
    clearDraft();
    clearStarterHabit();
    if (isFirst) {
      if (draft.focus) recordOnce("ONBOARDING_FOCUS_CHOSEN");
      finishGuide("WELCOME"); // they found their own way in
    } else if (!event) toast.success("Your habit is ready."); // the first one gets its own message on the dashboard
    forgetEvent();
    // Joining is still up to them: the event asks, with this habit filled in. It may have ended while they were planning.
    if (eventId && (event || eventsLoading)) {
      navigate(`/events/${eventId}`, { state: { habitId: habit.habitId } });
      return;
    }
    // Someone who asked for a squad meets it first.
    navigate(habit.groupId ? `/squad-match/${habit.groupId}` : "/dashboard");
  };

  const startOver = () => {
    clearDraft();
    clearStarterHabit();
    clearError();
    hasDraft.current = false;
    setKept(null);
    setRound((n) => n + 1);
  };

  if (eventId && eventsLoading) {
    return (
      <div className="event-huss grid min-h-dvh place-items-center bg-night text-white">
        <p role="status" className="font-game text-xl uppercase">
          On the way to town...
        </p>
      </div>
    );
  }

  if (eventId && way && theme) {
    return (
      <MissionBuilder
        key={round}
        event={event ?? way}
        theme={theme}
        initial={kept}
        owner={owner}
        onKeep={(draft, waiting) => {
          hasDraft.current = true;
          saveDraft(draft, owner, waiting);
        }}
        onPlain={() => {
          forgetEvent();
          setEventId(null);
        }}
        onStartOver={startOver}
      />
    );
  }

  return (
    <div className="min-h-dvh bg-canvas">
      <CreateHabitNavbar />

      <main className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
        {event && (
          <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm text-gray-700">
            This is your way into {event.name}.
            <button
              type="button"
              onClick={() => {
                forgetEvent();
                setEventId(null);
              }}
              className="cursor-pointer rounded font-medium text-gray-500 underline-offset-4 hover:text-gray-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
            >
              Just make a habit
            </button>
          </p>
        )}
        {kept && (
          <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm text-gray-700">
            {isSignedIn() ? "Your plan is just as you left it. Save it when you're ready." : "We kept the plan you started."}
            <button
              type="button"
              onClick={startOver}
              className="cursor-pointer rounded font-medium text-gray-500 underline-offset-4 hover:text-gray-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
            >
              Start over
            </button>
          </p>
        )}
        <CreateHabitFlow
          key={round}
          initial={kept}
          onChange={handleChange}
          onSave={handleSave}
          isSaving={isSaving}
          error={error}
          onClearError={clearError}
          activeHabits={habits.filter((habit) => !habit.paused).length}
        />
      </main>

      <AnimatePresence>
        {askToSignIn && (
          <Dialog
            title="Your plan is ready to save"
            onClose={() => setAskToSignIn(false)}
            actions={
              <>
                <Button className="border-transparent" onClick={() => setAskToSignIn(false)}>
                  Keep editing
                </Button>
                <Link to="/signin" className={buttonClass("secondary")}>
                  Sign in
                </Link>
                <Link to="/get-started" className={buttonClass("primary")}>
                  Create account
                </Link>
              </>
            }
          >
            <p>Sign in or create an account to save it. We'll keep your answers, so you won't have to fill anything in again.</p>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CreateHabitPage;
