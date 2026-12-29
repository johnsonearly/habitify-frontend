import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { Link } from "react-router-dom";

import { recordSample, sampleCount, sampleHabits } from "../components/explore/sample";
import MoreInfo from "../components/dashboard/ui/MoreInfo";
import Panel from "../components/dashboard/ui/Panel";
import SectionHeading from "../components/dashboard/ui/SectionHeading";
import { buttonClass } from "../components/dashboard/ui/buttonStyles";
import HabitRow from "../components/habit/HabitRow";
import PlannedCount from "../components/progress/PlannedCount";
import type { HabitActions } from "../hooks/useHabitActions";
import { isSignedIn } from "../utils/session";

/** The real components with made-up habits. Nothing here talks to the backend, and leaving the page forgets it all. */
export default function ExplorePage() {
  const [habits, setHabits] = useState(sampleHabits);
  const signedIn = isSignedIn();
  const done = habits.filter((habit) => habit.completedToday).length;

  const record = (habitId: string, status: "COMPLETED" | "MINIMUM" | "SKIPPED" | null) => {
    setHabits((current) => recordSample(current, habitId, status));
    return Promise.resolve(true);
  };
  const nothing = () => Promise.resolve(false);
  const actions: HabitActions = {
    checkIn: (habitId, minimum = false) => record(habitId, minimum ? "MINIMUM" : "COMPLETED"),
    undoCheckIn: (habitId) => record(habitId, null),
    skip: (habitId) => record(habitId, "SKIPPED"),
    cancelPending: () => {},
    pause: nothing,
    resume: nothing,
    reschedule: nothing,
    pendingId: null,
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-canvas text-gray-900">
        <div className="sticky top-0 z-10 border-b border-gray-200 bg-white">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-3">
            <p className="text-sm text-gray-700">
              <span className="font-semibold text-gray-900">This is a sample.</span> Tap anything. Nothing is saved.
            </p>
            <Link to={signedIn ? "/dashboard" : "/"} className={buttonClass("secondary", "sm")}>
              Leave
            </Link>
          </div>
        </div>

        <main className="mx-auto max-w-3xl space-y-10 px-5 py-8 sm:py-12">
          <header>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">A day in SquadUp</h1>
            <p className="mt-2 text-base leading-relaxed text-gray-600">
              Two example habits, partway through a week. Tap a circle to check in.
            </p>
          </header>

          <section>
            <SectionHeading title="Today" meta={`${done} of ${habits.length} done`} />
            <Panel className="overflow-hidden">
              <ul className="divide-y divide-gray-100">
                {habits.map((habit) => (
                  <HabitRow key={habit.habitId} habit={habit} actions={actions} linked={false} />
                ))}
              </ul>
            </Panel>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Each habit follows something you already do, like breakfast. On a difficult day there's a small version, so a day
              doesn't have to be all or nothing.
            </p>
          </section>

          <section>
            <SectionHeading title="Last 7 days" />
            <Panel className="p-5 sm:p-6">
              <PlannedCount count={sampleCount(habits)} empty="" />
            </Panel>
          </section>

          <section>
            <SectionHeading title="A squad, if you want one" />
            <Panel className="p-5 sm:p-6">
              <p className="max-w-prose text-base leading-relaxed text-gray-700">
                Invite a friend, or get matched with up to three people. They can cheer when you check in, and you can cheer
                back. There's no leaderboard.
              </p>
              <MoreInfo question="What would they see?" className="mt-3">
                Your name, and only what you tick: the habit's name, your progress or your milestones. Notes, reasons and your
                check-in history are never shared.
              </MoreInfo>
            </Panel>
          </section>

          <div className="flex flex-wrap items-center gap-4 border-t border-gray-200 pt-8">
            <Link to="/create-habit" className={buttonClass("primary")}>
              Plan my own habit
            </Link>
            {!signedIn && <p className="text-sm text-gray-600">No account needed until you save it.</p>}
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
