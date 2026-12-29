import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import Button from "../../components/dashboard/ui/Button";
import EmptyState from "../../components/dashboard/ui/EmptyState";
import LoadError from "../../components/dashboard/ui/LoadError";
import PageHeader from "../../components/dashboard/ui/PageHeader";
import Panel from "../../components/dashboard/ui/Panel";
import ProgressBar from "../../components/dashboard/ui/ProgressBar";
import SectionHeading from "../../components/dashboard/ui/SectionHeading";
import SuggestionTags from "../../components/createhabit/SuggestionTags";
import InsightNote from "../../components/progress/InsightNote";
import PlannedCount from "../../components/progress/PlannedCount";
import { recordEvent } from "../../api/services/notifications.service";
import { useWeeklyReview } from "../../hooks/useWeeklyReview";
import { addDays, formatShortDate } from "../../utils/date";
import { REASON_LABELS } from "../../utils/plan";
import type { AdjustmentKind, SquadFeeling, WeeklyReview } from "../../types";

const ADJUSTMENTS: Record<AdjustmentKind, string> = {
  MOVED: "moved a session",
  PAUSED: "took a break",
  DAYS_CHANGED: "changed the days",
  PLAN_CHANGED: "adjusted the plan",
};

const FEELINGS: { value: SquadFeeling; label: string }[] = [
  { value: "SUPPORTIVE", label: "Supportive" },
  { value: "NEUTRAL", label: "Neither here nor there" },
  { value: "PRESSURE", label: "Like pressure" },
];

export default function WeeklyReviewPage() {
  const [params] = useSearchParams();
  const week = params.get("week");
  const { review, isLoading, error, refetch, save, isSaving, saveError } = useWeeklyReview(week);
  const weekStart = review?.weekStart;

  useEffect(() => {
    if (weekStart) recordEvent("WEEKLY_REFLECTION_VIEWED");
  }, [weekStart]);

  if (isLoading) return <p className="text-base text-gray-600">Looking back over your week...</p>;
  if (error || !review) {
    return <Panel>{error && <LoadError title="We couldn't load your week" error={error} onRetry={refetch} />}</Panel>;
  }

  const range = `${formatShortDate(review.weekStart)} to ${formatShortDate(review.weekEnd)}`;

  return (
    <div className="max-w-3xl space-y-10">
      <PageHeader
        eyebrow={range}
        title="Your week"
        action={
          <Link
            to={`/review?week=${addDays(review.weekStart, -7)}`}
            className="text-sm font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline"
          >
            The week before
          </Link>
        }
      />

      {review.total.planned === 0 ? (
        <Panel>
          <EmptyState title="Nothing was planned that week" description="Weeks with planned sessions show up here." />
        </Panel>
      ) : (
        <>
          <Panel className="p-5 sm:p-7">
            <PlannedCount count={review.total} empty="" />
            <ul className="mt-6 space-y-4 border-t border-gray-100 pt-6">
              {review.habits.map(({ habitId, title, progress }) => (
                <li key={habitId}>
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="min-w-0 font-medium text-gray-900 [overflow-wrap:anywhere]">{title}</span>
                    <span className="shrink-0 text-gray-600">
                      {progress.completed} of {progress.planned}
                      {progress.minimum > 0 && `, ${progress.minimum} small`}
                    </span>
                  </div>
                  <ProgressBar value={progress.completed} max={progress.planned} label="Planned sessions done" className="mt-2" />
                </li>
              ))}
            </ul>
            {review.mostConsistent && (
              <p className="mt-6 text-base text-gray-700">
                Most consistent: <span className="font-semibold text-gray-900">{review.mostConsistent}</span>
              </p>
            )}
          </Panel>

          {(review.reasons.length > 0 || review.adjustments.length > 0) && (
            <div className="grid gap-10 sm:grid-cols-2">
              {review.reasons.length > 0 && (
                <section>
                  <SectionHeading title="What got in the way" />
                  <ul className="space-y-2 text-base text-gray-700">
                    {review.reasons.map(({ reason, count }) => (
                      <li key={reason}>
                        {REASON_LABELS[reason]}
                        {count > 1 && <span className="text-gray-500"> ({count} times)</span>}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {review.adjustments.length > 0 && (
                <section>
                  <SectionHeading title="What you changed" />
                  <ul className="space-y-2 text-base text-gray-700">
                    {review.adjustments.map(({ habitId, title, kind }) => (
                      <li key={habitId + kind} className="[overflow-wrap:anywhere]">
                        {title}: {ADJUSTMENTS[kind]}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}

          <section>
            <SectionHeading title="Worth a look" />
            {review.insights.length > 0 ? (
              <div className="space-y-6">
                {review.insights.slice(0, 3).map((insight) => (
                  <InsightNote key={insight.habitId + insight.text} insight={insight} />
                ))}
              </div>
            ) : (
              <p className="text-base text-gray-600">
                It's too early to spot patterns. After a few weeks of sessions, anything that stands out will show up here.
              </p>
            )}
          </section>

          <NextWeek key={review.weekStart} review={review} onSave={save} isSaving={isSaving} error={saveError?.message ?? null} />
        </>
      )}
    </div>
  );
}

interface NextWeekProps {
  review: WeeklyReview;
  onSave: ReturnType<typeof useWeeklyReview>["save"];
  isSaving: boolean;
  error: string | null;
}

function NextWeek({ review, onSave, isSaving, error }: NextWeekProps) {
  const [focus, setFocus] = useState(review.focus ?? "");
  const [feeling, setFeeling] = useState<SquadFeeling | null>(review.squadFeeling);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await onSave({ weekStart: review.weekStart, focus, squadFeeling: feeling });
    } catch {
      return; // shown through `error`
    }
    toast.success(focus.trim() ? "Saved. You'll see it on your dashboard." : "Saved.");
  };

  return (
    <form onSubmit={handleSubmit}>
      <Panel className="space-y-7 p-5 sm:p-7">
        <div>
          <label htmlFor="focus" className="text-lg font-bold tracking-tight text-gray-900">
            One thing to focus on next
          </label>
          <p className="mb-3 mt-1 text-sm text-gray-600">Optional, and only for you.</p>
          <input
            id="focus"
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
            maxLength={160}
            placeholder="Start before dinner, not after"
            className="h-12 w-full rounded-2xl border border-gray-200 bg-white px-4 text-base outline-none transition placeholder:text-gray-400 focus:border-green-500"
          />
          {!focus && review.suggestedFocus && <SuggestionTags suggestions={[review.suggestedFocus]} onSelect={setFocus} />}
        </div>

        {review.inSquad && (
          <fieldset>
            <legend className="font-semibold text-gray-900">How did your squad feel this week?</legend>
            <p className="mt-0.5 text-sm text-gray-600">Your squad never sees this.</p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {FEELINGS.map(({ value, label }) => (
                <label key={value} className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                  <input
                    type="radio"
                    name="feeling"
                    checked={feeling === value}
                    onChange={() => setFeeling(value)}
                    className="h-4 w-4 accent-green-600"
                  />
                  {label}
                </label>
              ))}
            </div>
            {feeling === "PRESSURE" && (
              <p className="mt-3 text-sm text-gray-600">
                It's meant to help. You can share less, or leave, on the{" "}
                <Link to="/squad" className="font-medium text-green-700 hover:underline">
                  squad page
                </Link>
                .
              </p>
            )}
          </fieldset>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary" disabled={isSaving}>
          {isSaving ? "Saving..." : review.completed ? "Save changes" : "Finish review"}
        </Button>
      </Panel>
    </form>
  );
}
