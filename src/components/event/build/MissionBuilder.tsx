import { useEffect, useRef, useState, type FormEvent } from "react";
import { MotionConfig, motion } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import GameScreen from "../GameScreen";
import Host from "../Host";
import NightSky from "../NightSky";
import type { Mood } from "../art/huss";
import { gameButton, gameLink } from "../gameStyles";
import type { EventTheme } from "../themes";
import { ActionScene, DaysScene, LaneScene, MineScene, MissionScene } from "./PlanScenes";
import { GoScene, YouScene } from "./PlayerScenes";
import { categoryFor } from "./plans";
import { toApiError, type ApiError } from "../../../api/errors";
import { dressAvatar, getLiveEvents } from "../../../api/services/events.service";
import { updateHabit } from "../../../api/services/habits.service";
import { recordOnce } from "../../../api/services/notifications.service";
import { queryKeys } from "../../../hooks/queryKeys";
import { useFinishGuide } from "../../../hooks/useGuide";
import { useHabits } from "../../../hooks/useHabits";
import { useTakePart } from "../../../hooks/useLiveEvents";
import { useCreateHabit } from "../../../hooks/useSaveHabit";
import { play } from "../../../hooks/useSound";
import { useUser } from "../../../hooks/useUser";
import { formatDay } from "../../../utils/date";
import { forgetEvent } from "../../../utils/eventIntent";
import { hasPlans, laneFor } from "../../../utils/events";
import { clearDraft, type BuildScene, type GameDraft, type HabitDraft } from "../../../utils/habitDraft";
import { EMPTY_PLAN, describeAction, describeSchedule, tidyPlan } from "../../../utils/plan";
import { currentUsername, isSignedIn } from "../../../utils/session";
import { clearStarterHabit, readStarterHabit } from "../../../utils/starterHabit";
import type { HabitPlan, Lane, LiveEvent } from "../../../types";

interface Props {
  event: LiveEvent;
  theme: EventTheme;
  /** Answers to carry on from. */
  initial: HabitDraft | null;
  /** Keeps what they chose. `waiting` when they go and sign in. */
  onKeep: (draft: HabitDraft, waiting?: boolean) => void;
  /** Whose draft this is, or null for a visitor's. */
  owner: string | null;
  /** They only want the habit, without the event. */
  onPlain: () => void;
  onStartOver: () => void;
}

const NEW: BuildScene[] = ["intro", "lane", "mission", "action", "days", "you", "go"];
const EXISTING: BuildScene[] = ["intro", "mine", "you", "go"];

const START: GameDraft = { scene: "intro", lane: null, habitIds: [], body: "BODY_MALE", skin: "SKIN_4", hair: "HAIR_SHORT", showName: false, before: null, made: null };

const MOODS: Partial<Record<BuildScene, Mood>> = { intro: "waving", mission: "thinking", action: "thinking", go: "cheering" };

/** From "what are you building?" to inside the event. It ends in the usual habit, saved the usual way. */
export default function MissionBuilder({ event, theme, initial, onKeep, owner, onPlain, onStartOver }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const signedIn = isSignedIn();
  const { habits, isLoading, error: habitsError, refetch } = useHabits(signedIn);
  const { user } = useUser(signedIn);
  const { create } = useCreateHabit();
  const { join } = useTakePart(event.id);
  const finishGuide = useFinishGuide();

  const [plan, setPlan] = useState<HabitPlan>(() => initial?.plan ?? { ...EMPTY_PLAN, title: readStarterHabit() });
  const [game, setGame] = useState<GameDraft>(() => initial?.game ?? START);
  const [resumed, setResumed] = useState(initial?.game !== undefined && initial.game.scene !== "intro");
  // They came from the summary, and go back there. A lane for a habit they have already is only asked from there.
  const [editing, setEditing] = useState(() => game.habitIds.length > 0 && !EXISTING.includes(game.scene));
  const [nudge, setNudge] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [asking, setAsking] = useState<"save" | "habits" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  const { scene } = game;
  const existing = habits.filter((habit) => hasPlans([habit]));
  const own = game.habitIds.length > 0 || scene === "mine";
  const path = own ? EXISTING : NEW;
  const at = editing ? path.length - 1 : path.indexOf(scene);
  const firstName = user?.name?.trim().split(/\s+/)[0] || null;
  const draft: HabitDraft = { plan, withStages: false, focus: null, step: 1, game };

  const change = (changes: Partial<HabitPlan>) => {
    setNudge(null);
    setPlan((now) => ({ ...now, ...changes }));
  };
  const set = (changes: Partial<GameDraft>) => {
    setNudge(null);
    setProblem(null);
    setGame((now) => ({ ...now, ...changes }));
  };

  useEffect(() => {
    if (signedIn) recordOnce("LIVE_EVENT_JOIN_STARTED");
  }, [signedIn]);

  const kept = useRef(onKeep);
  useEffect(() => {
    kept.current = onKeep;
  });
  useEffect(() => {
    if (game.scene !== "intro") kept.current({ plan, withStages: false, focus: null, step: 1, game });
  }, [plan, game]);

  // Bring keyboard and screen reader users along.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, [scene]);

  const go = (to: BuildScene, changes: Partial<GameDraft> = {}) => {
    setResumed(false);
    setPlan(tidyPlan);
    set({ ...changes, scene: to });
  };
  const next = (changes: Partial<GameDraft> = {}) => {
    play("done");
    if (editing) {
      setEditing(false);
      go("go", changes);
    } else go(path[at + 1], changes);
  };
  const back = () => {
    if (editing) {
      setEditing(false);
      go("go");
    } else go(path[Math.max(0, at - 1)], scene === "mine" ? { habitIds: [] } : {});
  };

  /** What is still missing before this scene is done, in the host's words. */
  const missing: string | null =
    scene === "lane" && !game.lane
      ? "Tap a lane first. You can't pick a wrong one."
      : (scene === "mission" || scene === "action") && plan.title.trim() === ""
        ? "I need something to work with! Type it, or take an idea."
        : scene === "days" && plan.scheduledDays.length === 0
          ? "Pick at least one day."
          : scene === "mine" && game.habitIds.length === 0
            ? "Pick one of yours first."
            : null;

  const forward = () => {
    if (saving) return;
    if (missing) setNudge(missing);
    else if (scene === "go") void enter();
    else next();
  };

  const bringOwn = () => {
    if (!signedIn) setAsking("habits");
    else if (existing.length > 0) go("mine", { habitIds: [] });
    else if (habitsError) setNudge("I can't see your habits right now. Check your connection, or plan it here.");
    else go("lane"); // none in here yet, so this is where it gets written down
  };

  const signInFirst = () => {
    onKeep(draft, true);
    setAsking("save");
  };

  /** The habit this draft stands for. After a lost answer it looks first, so that trying again doesn't make a second one. */
  const habitFor = async (ready: HabitPlan): Promise<string> => {
    const text = JSON.stringify(ready);
    const remember = (habitId: string) => {
      const changes = { made: { habitId, plan: text }, before: null };
      setGame((now) => ({ ...now, ...changes }));
      onKeep({ ...draft, game: { ...game, ...changes } });
      return habitId;
    };
    if (game.made) {
      if (game.made.plan !== text) await updateHabit(game.made.habitId, ready);
      return remember(game.made.habitId);
    }
    if (game.before) {
      const { data, error } = await refetch();
      if (error || !data) throw error;
      const there = data.find((habit) => habit.title === ready.title && !game.before!.includes(habit.habitId));
      if (there) return remember(there.habitId);
    }
    const before = { before: game.before ?? habits.map(({ habitId }) => habitId) };
    setGame((now) => ({ ...now, ...before }));
    onKeep({ ...draft, game: { ...game, ...before } });
    return remember((await create({ plan: ready, withStages: false })).habitId);
  };

  const enter = async () => {
    if (!signedIn || !isSignedIn()) return signInFirst();
    if (owner && currentUsername() !== owner) {
      toast.error("Someone else is signed in now. Sign in as yourself to save this plan.");
      return;
    }
    const lane = game.lane!;
    const tidy = tidyPlan(plan);
    setSaving(true);
    setProblem(null);
    let step: "habit" | "join" = "habit";
    try {
      const habitIds = own ? game.habitIds : [await habitFor({ ...tidy, category: categoryFor(tidy.title, lane) })];
      step = "join";
      await join({ habitIds, lane, showName: game.showName }).catch(async (failure) => {
        // An earlier try, or another tab, may have been let in without us hearing about it.
        if (toApiError(failure).kind !== "conflict" || !(await isIn(event.id))) throw failure;
      });
    } catch (failure) {
      setSaving(false);
      const error = toApiError(failure);
      if (error.kind === "unauthenticated") signInFirst();
      else setProblem(describe(error, step, own, event.name));
      return;
    }
    // Only looks: if this doesn't arrive, they can dress up inside.
    await dressAvatar(event.id, { BODY: game.body ?? "BODY_MALE", SKIN: game.skin, HAIR: game.hair, HAIR_COLOR: "COLOR_BLACK" }).catch(() => {});
    void queryClient.invalidateQueries({ queryKey: queryKeys.events });
    clearDraft();
    clearStarterHabit();
    forgetEvent();
    finishGuide("WELCOME"); // they found their own way in
    play("enter");
    navigate(`/events/${event.id}`, { replace: true, state: { welcome: true } });
  };

  const says: Record<BuildScene, [string, string?]> = {
    intro: ["In this world, everyone is playing. But what are you building?", "Your avatar grows as you build consistency. Let's choose what you're working towards."],
    mine: ["You came prepared. Which one are we playing with?"],
    lane: ["First, what lane are we in?", "You're ranked with people working on the same kind of thing."],
    mission: ["Alright. What's one thing you want to get better at?", game.lane ? theme.host.lanes[game.lane] : undefined],
    action: ["Let's make it something you can actually show up for.", plan.targetMinutes >= 45 ? `${plan.targetMinutes} minutes is a lot on a busy day. Start smaller, and grow later?` : "Small is good. Small is how you win."],
    days: ["When are we showing up?", "Days you don't pick are rest days. They never count against you."],
    you: ["Your journey starts now.", "This is you. Show up, and watch what happens."],
    go: ["Your mission is set. Let's get to work.", event.status === "REGISTRATION" ? `The game starts ${formatDay(event.startsOn)}. Your spot is ready.` : undefined],
  };
  const [line, more] = says[scene];

  const action =
    scene === "intro"
      ? "Let's build"
      : scene !== "go"
        ? editing
          ? "Done"
          : scene === "you"
            ? "That's me"
            : "Continue"
        : saving
          ? "One moment..."
          : !signedIn
            ? "Save my character"
            : event.status === "REGISTRATION"
              ? "Save my spot"
              : `Enter ${event.name}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className={`${theme.className} relative flex min-h-dvh flex-col overflow-x-clip bg-night text-white`}>
        <NightSky />
        <header className="relative bg-night">
          <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-2">
            {at > 0 ? (
              <button type="button" onClick={back} disabled={saving} aria-label="Back" className={icon}>
                <ArrowLeft className="h-6 w-6" aria-hidden="true" />
              </button>
            ) : (
              <span className="w-12" />
            )}
            <div role="progressbar" aria-label="How far along you are" aria-valuemin={1} aria-valuemax={path.length} aria-valuenow={at + 1} className="flex flex-1 gap-1.5">
              {path.map((id, i) => (
                <span key={id} className={`h-3 flex-1 rounded-sm transition-colors duration-300 ${i <= at ? "bg-lime" : "bg-dusk"}`} />
              ))}
            </div>
            <Link to={`/events/${event.id}`} aria-label="Leave. Your answers are kept" className={icon}>
              <X className="h-6 w-6" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            forward();
          }}
          className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col px-5"
        >
          <main className={`flex-1 pb-6 pt-5 sm:pt-8 ${scene === "intro" ? "flex flex-col justify-center" : ""}`}>
            <Host theme={theme} mood={nudge ? "thinking" : MOODS[scene]} tapLabel={scene === "go" ? `Cheer with ${theme.host.name}` : "Continue"} onTap={scene === "go" ? () => setNudge("Press the big button when you're ready.") : forward}>
              <motion.div key={scene} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }}>
                <h1 ref={heading} tabIndex={-1} className="font-game text-xl uppercase leading-tight outline-none sm:text-3xl">
                  {line}
                </h1>
                {(nudge ?? more) && (
                  <motion.p key={nudge ?? "more"} role={nudge ? "alert" : undefined} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: nudge ? 0 : 0.35 }} className="mt-2 leading-snug sm:text-lg">
                    {nudge ?? more}
                  </motion.p>
                )}
              </motion.div>
            </Host>

            {resumed && (
              <p className="mt-5 flex flex-wrap items-center gap-x-4 rounded-lg bg-dusk px-4 py-2">
                Your answers are just as you left them.
                <button type="button" onClick={onStartOver} className={`cursor-pointer ${gameLink}`}>
                  Start over
                </button>
              </p>
            )}

            <motion.div key={scene} initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, ease: "easeOut" }} className={scene === "intro" ? "" : "mt-7"}>
              {scene === "mine" && <MineScene habits={habits} chosen={game.habitIds} onChange={(habitIds) => set({ habitIds, lane: laneFor(habits.find(({ habitId }) => habitId === habitIds[0])?.category) })} />}
              {scene === "lane" && <LaneScene theme={theme} lane={game.lane} onPick={(lane: Lane) => next({ lane })} />}
              {scene === "mission" && (
                <MissionScene
                  plan={plan}
                  onChange={change}
                  lane={game.lane ?? "GROWTH"}
                  onIdea={(title) => {
                    setPlan((now) => ({ ...now, title, targetMinutes: 0, minimumAction: "" }));
                    next();
                  }}
                />
              )}
              {scene === "action" && <ActionScene plan={plan} onChange={change} />}
              {scene === "days" && <DaysScene plan={plan} onChange={change} />}
              {scene === "you" && <YouScene theme={theme} game={game} days={event.days} onChange={set} />}
              {scene === "go" && (
                <GoScene
                  theme={theme}
                  game={game}
                  mission={own ? habits.filter(({ habitId }) => game.habitIds.includes(habitId)).map(({ title }) => title).join(", ") : capital(describeAction(tidyPlan(plan)))}
                  schedule={own ? null : describeSchedule(plan)}
                  firstName={firstName}
                  signedIn={signedIn}
                  onEdit={(to) => {
                    setEditing(true);
                    go(to);
                  }}
                  onChange={set}
                />
              )}
            </motion.div>

            {problem && (
              <p role="alert" className="mt-5 rounded-lg bg-white p-4 font-semibold text-night">
                {problem}
              </p>
            )}
          </main>

          <div className={`z-10 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 ${scene === "intro" ? "sm:pb-16" : "sticky bottom-0 bg-night"}`}>
            {scene !== "lane" || editing || game.lane ? (
              <button type="submit" disabled={saving || (scene === "go" && signedIn && isLoading)} className={`w-full ${gameButton("lime", "lg")}`}>
                {action}
              </button>
            ) : null}
            {scene === "intro" && (
              <div className="mt-5 flex flex-col items-center gap-3">
                <button type="button" onClick={bringOwn} disabled={signedIn && isLoading} className={`w-full ${gameButton("white")}`}>
                  I already have a habit
                </button>
                <button type="button" onClick={onPlain} className={`cursor-pointer text-sm ${gameLink}`}>
                  Just make a habit, without {event.name}
                </button>
              </div>
            )}
            {scene === "mine" && !editing && (
              <button type="button" onClick={() => go("lane", { habitIds: [], lane: null })} className={`mx-auto mt-3 block cursor-pointer ${gameLink}`}>
                Plan a new one instead
              </button>
            )}
          </div>
        </form>

        {asking && (
          <GameScreen
            theme={theme}
            title={asking === "save" ? "Save your character." : "Bring it in."}
            action={asking === "save" ? "Create my account" : "I'm new here"}
            onAction={() => {
              if (asking === "save") return navigate("/get-started");
              setAsking(null);
              go("lane");
            }}
            onClose={() => setAsking(null)}
          >
            <p className="mt-5 text-lg leading-relaxed">
              {asking === "save"
                ? "It takes an account to keep what you build. Your mission and your character stay just like this, and then you're in."
                : "Already on SquadUp? Sign in, and your habits come with you. If it's a habit you have in real life, we'll write it down here in a few taps."}
            </p>
            <p className="mt-6 text-lg">
              {asking === "save" && "Already on SquadUp? "}
              <Link to="/signin" className={gameLink}>
                Sign in
              </Link>
            </p>
            <button type="button" onClick={() => setAsking(null)} className={`order-last mt-4 cursor-pointer ${gameLink}`}>
              Not now
            </button>
          </GameScreen>
        )}
      </div>
    </MotionConfig>
  );
}

const icon = "flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg hover:bg-dusk focus-visible:outline-3 focus-visible:outline-white";

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const isIn = async (eventId: string): Promise<boolean> =>
  (await getLiveEvents().catch(() => [])).some(({ id, participation }) => id === eventId && participation !== null);

/** What went wrong, and what is safe by now. */
const describe = ({ kind, message }: ApiError, step: "habit" | "join", own: boolean, name: string): string => {
  const safe = step === "join" && !own ? " Your habit is saved." : "";
  if (kind === "network") return `The gate didn't open.${safe} Check your connection and press it again.`;
  if (step === "join" && kind === "invalid") return `This one needs at least two planned days before ${name} ends. Change your days and try again.${safe}`;
  if (step === "join" && kind === "conflict") return `${name} isn't letting anyone in right now.${safe} Close this to see where it stands.`;
  return `${message}${safe}`;
};
