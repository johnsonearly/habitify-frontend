import { useEffect, useRef, useState } from "react";
import { ListTodo, TrendingUp, Users } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";

import Button from "../components/dashboard/ui/Button";
import Art from "../components/event/Art";
import { themeOf } from "../components/event/themes";
import { useLiveEvents } from "../hooks/useLiveEvents";
import { useFinishGuide } from "../hooks/useGuide";
import { useHabits } from "../hooks/useHabits";
import { isSignedIn } from "../utils/session";
import type { LiveEvent } from "../types";

const IDEAS = [
  { icon: ListTodo, title: "My habits", text: "This is where you create and manage the habits you want to build." },
  {
    icon: TrendingUp,
    title: "Your progress",
    text: "See how consistently you're showing up and how your habits are developing over time.",
  },
  {
    icon: Users,
    title: "Your squad",
    text: "Build alongside other people, share encouragement and stay accountable at your own pace. Only if you want to.",
  },
];

/** Shown once per account, before the dashboard. Every way out counts as seen. */
export default function WelcomePage() {
  const navigate = useNavigate();
  const finish = useFinishGuide();
  const [signedIn] = useState(isSignedIn);
  const { habits } = useHabits(signedIn);
  const [showIdeas, setShowIdeas] = useState(false);
  // An event that is on sets the tone. It isn't worth waiting for, so after a moment the usual welcome does.
  const { events, isLoading } = useLiveEvents();
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setWaited(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);
  const [settled, setSettled] = useState<{ event: LiveEvent | null } | null>(null);
  if (!settled && (!isLoading || waited)) setSettled({ event: events.find(({ status }) => status === "ACTIVE") ?? null });
  const event = settled?.event ?? null;
  const theme = themeOf(event?.theme);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (showIdeas) headingRef.current?.focus();
  }, [showIdeas]);

  if (!signedIn) return <Navigate to="/" replace />;

  const plan = () => {
    finish("WELCOME");
    navigate("/create-habit", { replace: true });
  };
  const explore = () => {
    finish("WELCOME");
    navigate("/dashboard", { replace: true, state: { tour: true } });
  };
  // Reading this again later, from Settings.
  const hasHabits = habits.length > 0;

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-gray-900">
      <header className="flex items-center justify-between px-5 py-5 sm:px-8">
        <span className="text-xl font-bold text-black">
          Squad<span className="text-green-600">Up</span>
        </span>
        <Button
          className="border-transparent bg-transparent"
          onClick={() => {
            finish("WELCOME");
            navigate("/dashboard", { replace: true });
          }}
        >
          Skip
        </Button>
      </header>

      <main
        className={`mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 pb-16 pt-6 transition-opacity duration-300 ${settled ? "" : "opacity-0"}`}
      >
        {theme && !showIdeas && (
          <div className={`${theme.className} mb-8 rounded-xl bg-night px-4 pb-3 pt-6`}>
            <Art parts={theme.art.world()} label={theme.art.worldAlt} className="mx-auto max-h-[36svh] w-full" />
          </div>
        )}
        <h1
          key={String(showIdeas)}
          ref={headingRef}
          tabIndex={-1}
          className={`text-3xl outline-none sm:text-4xl ${theme && !showIdeas ? "font-game uppercase leading-none" : "font-extrabold tracking-tight"}`}
        >
          {showIdeas ? "Three things to know" : theme && event ? `${event.name} is live.` : "Welcome to SquadUp."}
        </h1>

        {showIdeas ? (
          <ul className="mt-8 space-y-7">
            {IDEAS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-green-600" aria-hidden="true" />
                <div>
                  <h2 className="font-bold">{title}</h2>
                  <p className="mt-1 text-base leading-relaxed text-gray-600">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-gray-600">
            {theme && <p className="text-xl font-semibold text-gray-900">{theme.story.title}</p>}
            <p>{theme && "You can join in with one habit. "}Pick one small thing you'd like to do more often. Three quick questions and you're set.</p>
            {!theme && <p>You can do it on your own, or alongside a small squad later. That's up to you.</p>}
          </div>
        )}

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          {hasHabits ? (
            <Button variant="primary" className="h-12" onClick={() => navigate("/dashboard", { replace: true })}>
              Back to my dashboard
            </Button>
          ) : (
            <Button variant="primary" className="h-12" onClick={plan}>
              {theme ? "LET'S GO" : "Let's go"}
            </Button>
          )}
          <Button className="h-12" onClick={explore}>
            Look around first
          </Button>
        </div>
        {!showIdeas && (
          <button
            type="button"
            onClick={() => setShowIdeas(true)}
            className="mt-5 w-fit cursor-pointer rounded text-sm font-medium text-gray-600 underline underline-offset-4 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 pointer-coarse:py-2"
          >
            How does SquadUp work?
          </button>
        )}
      </main>
    </div>
  );
}
