import { useEffect, useRef, useState } from "react";
import { ListTodo, TrendingUp, Users } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";

import Button from "../components/dashboard/ui/Button";
import { useFinishGuide } from "../hooks/useGuide";
import { useHabits } from "../hooks/useHabits";
import { isSignedIn } from "../utils/session";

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

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 pb-16 pt-6">
        <h1
          key={String(showIdeas)}
          ref={headingRef}
          tabIndex={-1}
          className="text-3xl font-extrabold tracking-tight outline-none sm:text-4xl"
        >
          {showIdeas ? "Three things to know" : "Welcome to SquadUp."}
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
            <p>Building better habits doesn't have to be something you do alone.</p>
            <p>
              SquadUp helps you turn personal goals into consistent actions, track your progress and grow alongside people who
              support your journey.
            </p>
          </div>
        )}

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          {!showIdeas ? (
            <Button variant="primary" className="h-12" onClick={() => setShowIdeas(true)}>
              Let's get started
            </Button>
          ) : hasHabits ? (
            <Button variant="primary" className="h-12" onClick={() => navigate("/dashboard", { replace: true })}>
              Back to my dashboard
            </Button>
          ) : (
            <Button variant="primary" className="h-12" onClick={plan}>
              Plan my first habit
            </Button>
          )}
          <Button className="h-12" onClick={explore}>
            {showIdeas ? "Look around first" : "Explore first"}
          </Button>
        </div>
      </main>
    </div>
  );
}
