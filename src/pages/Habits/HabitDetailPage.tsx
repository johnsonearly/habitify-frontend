import { AnimatePresence } from "framer-motion";
import { useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import Button from "../../components/dashboard/ui/Button";
import Dialog from "../../components/dashboard/ui/Dialog";
import LoadError from "../../components/dashboard/ui/LoadError";
import PageHeader from "../../components/dashboard/ui/PageHeader";
import Panel from "../../components/dashboard/ui/Panel";
import SectionHeading from "../../components/dashboard/ui/SectionHeading";
import { buttonClass } from "../../components/dashboard/ui/buttonStyles";
import HabitRow from "../../components/habit/HabitRow";
import PlanSummary from "../../components/habit/PlanSummary";
import { DayLegend, DayMark, DayStateLabel } from "../../components/habit/dayStates";
import PlannedCount from "../../components/progress/PlannedCount";
import WeeklyChart from "../../components/progress/WeeklyChart";
import { toApiError } from "../../api/errors";
import { useHabitActions, type HabitActions } from "../../hooks/useHabitActions";
import { useHabitProgress } from "../../hooks/useHabitProgress";
import { useArchiveHabit, useDeleteHabit } from "../../hooks/useSaveHabit";
import { formatShortDate, todayIso } from "../../utils/date";
import { WEEK } from "../../utils/plan";
import type { HabitDTO, HabitDay } from "../../types";

export default function HabitDetailPage() {
  const { habitId = "" } = useParams();
  const { progress, isLoading, error, refetch } = useHabitProgress(habitId);
  const actions = useHabitActions();

  if (isLoading) return <p className="text-base text-gray-600">Getting your habit...</p>;
  if (error || !progress) {
    return <Panel>{error && <LoadError title="We couldn't load this habit" error={error} onRetry={refetch} />}</Panel>;
  }

  const { habit, days, weeks, last30Days, allTime } = progress;

  return (
    <div className="space-y-10">
      <div>
        <Link
          to="/habits"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Your habits
        </Link>
        <PageHeader
          title={habit.title}
          subtitle={habit.paused ? "Paused" : `Started ${formatShortDate(habit.startDate)}`}
        />
      </div>

      <div className="grid gap-10 lg:grid-cols-5">
        <div className="min-w-0 space-y-10 lg:col-span-3">
          {habit.plannedToday && (
            <section>
              <SectionHeading title="Today" />
              <Panel className="overflow-hidden">
                <ul>
                  <HabitRow habit={habit} actions={actions} />
                </ul>
              </Panel>
            </section>
          )}

          <section>
            <SectionHeading title="Recent weeks" />
            <Panel className="space-y-5 p-5 sm:p-6">
              <Calendar days={sinceStart(days)} />
              <DayLegend days={days} />
            </Panel>
          </section>

          <section>
            <SectionHeading title="Week by week" meta="Done out of planned" />
            <Panel className="p-5 sm:p-6">
              <WeeklyChart weeks={weeks} />
            </Panel>
          </section>
        </div>

        <div className="min-w-0 space-y-10 lg:col-span-2">
          <section>
            <SectionHeading title="Your plan" />
            <Panel className="p-5 sm:p-6">
              {/* With stages, the current stage says how much to do. */}
              <PlanSummary plan={habit.milestoneTarget ? { ...habit, targetMinutes: 0 } : habit} />
              {habit.description && (
                <p className="mt-4 border-t border-gray-100 pt-4 text-sm leading-relaxed text-gray-600 [overflow-wrap:anywhere]">
                  {habit.description}
                </p>
              )}
              <Link to={`/habits/${habit.habitId}/edit`} className={`mt-5 ${buttonClass("secondary", "sm")}`}>
                Adjust plan
              </Link>
            </Panel>
          </section>

          {habit.milestones.length > 0 && <Stages habit={habit} />}

          <section>
            <SectionHeading title="Last 30 days" />
            <Panel className="p-5 sm:p-6">
              <PlannedCount count={last30Days} empty="Progress shows up after your first check-in." />
              <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-gray-100 pt-5">
                <Stat label="In a row now" value={habit.streak} />
                <Stat label="Best run" value={habit.longestStreak} />
                <Stat label="Done in total" value={allTime.completed} />
              </dl>
            </Panel>
          </section>

          <section>
            <SectionHeading title="Company" />
            <Panel className="p-5 sm:p-6">
              <p className="text-sm leading-relaxed text-gray-600">
                {habit.groupId
                  ? "This habit is in a squad. You choose there what they can see."
                  : "Only you can see this habit. Some people like doing it with others."}
              </p>
              <Link
                to={habit.groupId ? "/squad" : `/squad?habit=${habit.habitId}`}
                className={`mt-4 ${buttonClass("secondary", "sm")}`}
              >
                {habit.groupId ? "Open squad" : "Do this with others"}
              </Link>
            </Panel>
          </section>

          <ManageHabit habit={habit} actions={actions} />
        </div>
      </div>
    </div>
  );
}

/** Leaves out whole weeks before the habit began. The days always start on a Monday. */
function sinceStart(days: HabitDay[]) {
  const first = days.findIndex((day) => day.state !== "NOT_STARTED");
  return days.slice(Math.max(0, first - (first % 7)));
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="text-sm text-gray-600">{label}</dt>
      <dd className="text-xl font-bold tabular-nums text-gray-900">{value}</dd>
    </div>
  );
}

function Calendar({ days }: { days: HabitDay[] }) {
  const today = todayIso();
  return (
    <div className="grid max-w-sm grid-cols-7 gap-y-2 text-center">
      {WEEK.map((day) => (
        <span key={day.value} aria-hidden="true" className="text-xs font-medium text-gray-500">
          {day.short}
        </span>
      ))}
      {days.map((day) => (
        <span
          key={day.date}
          title={formatShortDate(day.date)}
          className={`mx-auto rounded-full p-0.5 ${day.date === today ? "ring-2 ring-gray-900" : ""}`}
        >
          <DayMark state={day.state} size="md" />
          <span className="sr-only">
            {formatShortDate(day.date)}: <DayStateLabel state={day.state} />
          </span>
        </span>
      ))}
    </div>
  );
}

function Stages({ habit }: { habit: HabitDTO }) {
  const current = Number(habit.phase);
  const stage = habit.milestones[current];
  if (!stage) return null;
  return (
    <section>
      <SectionHeading title="Building up" meta={`Stage ${current + 1} of ${habit.milestones.length}`} />
      <Panel className="p-5 sm:p-6">
        <p className="font-semibold text-gray-900">
          {stage.title}
          {habit.milestoneTarget && <span className="font-normal text-gray-600"> · {habit.milestoneTarget}</span>}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{stage.description}</p>
        <p className="mt-3 text-sm text-gray-500">The next stage opens as you complete sessions, not as days pass.</p>
      </Panel>
    </section>
  );
}

/** Pausing and stopping keep the history. Deleting doesn't, so it sits apart and is red. Both final ones ask first. */
function ManageHabit({ habit, actions }: { habit: HabitDTO; actions: HabitActions }) {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const { archive, isSaving } = useArchiveHabit(habit.habitId);
  const { remove, isDeleting } = useDeleteHabit(habit.habitId);
  const [confirming, setConfirming] = useState<"stop" | "delete" | null>(hash === "#finish" ? "stop" : null);
  const busy = isSaving || isDeleting || actions.pendingId === habit.habitId;
  const keepIt = () => setConfirming(null);

  const finish = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
    } catch (error) {
      setConfirming(null);
      toast.error(toApiError(error).message);
      return;
    }
    toast.success(success);
    navigate("/habits");
  };

  return (
    <>
      <section>
        <SectionHeading title="Need a break?" />
        <Panel className="divide-y divide-gray-100">
          <Choice
            title={habit.paused ? "Paused" : "Pause"}
            description={
              habit.paused
                ? "Paused days don't count as missed. Your history is still here."
                : "Nothing is planned and nothing counts as missed until you pick it up again."
            }
          >
            {habit.paused ? (
              <Button size="sm" variant="primary" disabled={busy} onClick={() => actions.resume(habit.habitId)}>
                Resume
              </Button>
            ) : (
              <Button size="sm" disabled={busy} onClick={() => actions.pause(habit.habitId)}>
                Pause
              </Button>
            )}
          </Choice>
          <Choice title="Stop" description="Takes it off your list for good. Everything you recorded stays in your progress.">
            <Button size="sm" disabled={busy} onClick={() => setConfirming("stop")}>
              Stop habit
            </Button>
          </Choice>
        </Panel>
      </section>

      <section className="border-t border-gray-200 pt-8">
        <SectionHeading title="Delete this habit" />
        <p className="mb-4 text-sm leading-relaxed text-gray-600">
          Erases the habit and its whole history. To keep the history, stop it instead.
        </p>
        <Button size="sm" variant="dangerOutline" disabled={busy} onClick={() => setConfirming("delete")}>
          Delete habit
        </Button>
      </section>

      <AnimatePresence>
        {confirming === "stop" && (
          <Dialog
            title={`Stop "${habit.title}"?`}
            onClose={keepIt}
            actions={
              <>
                <Button onClick={keepIt}>Keep it</Button>
                <Button disabled={busy} onClick={() => finish(archive, "Stopped. Your progress is kept.")}>
                  {isSaving ? "Stopping..." : "Stop habit"}
                </Button>
              </>
            }
          >
            <p>It leaves your list and can't be restarted. If you might come back to it, pause it instead.</p>
            <p>Your check-ins stay in your weekly progress and reviews, and you keep your XP.</p>
            {habit.groupId && <p>You'll also leave the squad this habit is in.</p>}
          </Dialog>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {confirming === "delete" && (
          <Dialog
            title={`Delete "${habit.title}"?`}
            onClose={keepIt}
            actions={
              <>
                <Button onClick={keepIt}>Keep it</Button>
                <Button variant="danger" disabled={busy} onClick={() => finish(() => remove(), "Deleted.")}>
                  {isDeleting ? "Deleting..." : "Delete for good"}
                </Button>
              </>
            }
          >
            <p>
              This erases the habit, every check-in and its streak, also from your weekly progress and past reviews.{" "}
              <span className="font-semibold text-gray-900">It can't be undone.</span>
            </p>
            <p>You keep the XP and achievements you earned.</p>
            {habit.groupId && <p>You'll also leave the squad this habit is in.</p>}
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
}

function Choice({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 p-5 sm:px-6">
      <div className="min-w-0">
        <p className="font-semibold text-gray-900">{title}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-gray-600">{description}</p>
      </div>
      {children}
    </div>
  );
}
