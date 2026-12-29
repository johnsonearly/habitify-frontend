import { useCallback, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import CreateHabitFlow from "../components/createhabit/CreateHabitFlow";
import CreateHabitNavbar from "../components/createhabit/CreateHabitNavbar";
import Button from "../components/dashboard/ui/Button";
import Dialog from "../components/dashboard/ui/Dialog";
import { buttonClass } from "../components/dashboard/ui/buttonStyles";
import { toApiError } from "../api/errors";
import { useCreateHabit } from "../hooks/useSaveHabit";
import { useFinishGuide } from "../hooks/useGuide";
import { useHabits } from "../hooks/useHabits";
import { clearDraft, readDraft, saveDraft, type HabitDraft } from "../utils/habitDraft";
import { currentUsername, isSignedIn } from "../utils/session";
import { clearStarterHabit } from "../utils/starterHabit";

/** Open to everyone. An account is only needed to save, and the answers are kept while someone gets one. */
const CreateHabitPage = () => {
  const navigate = useNavigate();
  const { habits } = useHabits(isSignedIn());
  const finishGuide = useFinishGuide();
  const { create, isSaving, error, clearError } = useCreateHabit();

  const [kept, setKept] = useState(() => readDraft(currentUsername()));
  const [round, setRound] = useState(0); // a new key gives the form a clean start
  const [askToSignIn, setAskToSignIn] = useState(false);
  // Whose answers these are, even if their session ends halfway.
  const owner = useRef(currentUsername() ?? kept?.owner ?? null);
  const hasDraft = useRef(kept !== null);

  // Signed-in people can save right away, so theirs is only kept once there is a draft to keep up to date.
  const handleChange = useCallback((draft: HabitDraft) => {
    if (draft.plan.title.trim() === "") return;
    if (hasDraft.current || !isSignedIn()) saveDraft(draft, owner.current);
  }, []);

  const signInFirst = (draft: HabitDraft) => {
    hasDraft.current = true;
    saveDraft(draft, owner.current, true);
    setAskToSignIn(true);
  };

  const handleSave = async (draft: HabitDraft) => {
    if (!isSignedIn()) return signInFirst(draft);
    // Another account can sign in from a second tab. Never save one person's plan under the other's name.
    if (owner.current && currentUsername() !== owner.current) {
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
    if (habits.length === 0) finishGuide("WELCOME"); // they found their own way in
    toast.success("Your habit is ready.");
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

  return (
    <div className="min-h-dvh bg-canvas">
      <CreateHabitNavbar />

      <main className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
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
    </div>
  );
};

export default CreateHabitPage;
