import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import Button from "../../components/dashboard/ui/Button";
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
          action={
            <Link to={`/habits/${habit.habitId}/edit`} className={buttonClass("secondary")}>
              Adjust plan
            </Link>
          }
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
            <SectionHeading title="Last five weeks" />
            <Panel className="space-y-5 p-5 sm:p-6">
              <Calendar days={days} />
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

          <TakeABreak habit={habit} actions={actions} />
        </div>
      </div>
    </div>
  );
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

/** Three ways out, from lightest to final. Stopping and deleting ask first. */
function TakeABreak({ habit, actions }: { habit: HabitDTO; actions: HabitActions }) {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const { archive, isSaving } = useArchiveHabit(habit.habitId);
  const { remove, isDeleting } = useDeleteHabit(habit.habitId);
  const [confirming, setConfirming] = useState<"stop" | "delete" | null>(hash === "#finish" ? "stop" : null);
  const busy = isSaving || isDeleting || actions.pendingId === habit.habitId;

  const finish = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
    } catch (error) {
      toast.error(toApiError(error).message);
      return;
    }
    toast.success(success);
    navigate("/habits");
  };

  if (confirming) {
    const stopping = confirming === "stop";
    return (
      <Panel className="p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-gray-700">
          {stopping
            ? `This takes "${habit.title}" off your list for good. Points and past progress stay. If you might come back to it, pause it instead.`
            : `This erases "${habit.title}" and everything recorded for it. It can't be undone. Points you've earned stay.`}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            size="sm"
            disabled={busy}
            className={stopping ? "" : "border-red-300 text-red-700"}
            onClick={() => (stopping ? finish(archive, "Stopped. Your progress is kept.") : finish(remove, "Deleted."))}
          >
            {stopping ? "Stop habit" : "Delete for good"}
          </Button>
          <Button size="sm" className="border-transparent" onClick={() => setConfirming(null)}>
            Keep it
          </Button>
        </div>
      </Panel>
    );
  }
  return (
    <section>
      <SectionHeading title="Need a break?" />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {habit.paused ? (
          <Button size="sm" variant="primary" disabled={busy} onClick={() => actions.resume(habit.habitId)}>
            Resume
          </Button>
        ) : (
          <Button size="sm" disabled={busy} onClick={() => actions.pause(habit.habitId)}>
            Pause
          </Button>
        )}
        <button
          type="button"
          onClick={() => setConfirming("stop")}
          className="cursor-pointer text-sm font-medium text-gray-500 underline-offset-4 hover:text-gray-900 hover:underline"
        >
          Stop this habit
        </button>
        <button
          type="button"
          onClick={() => setConfirming("delete")}
          className="cursor-pointer text-sm font-medium text-gray-500 underline-offset-4 hover:text-gray-900 hover:underline"
        >
          Delete
        </button>
      </div>
      <p className="mt-3 text-sm text-gray-600">
        {habit.paused ? "Paused days don't count as missed." : "While it's paused, nothing is planned and nothing counts as missed."}
      </p>
    </section>
  );
}
