import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";

import LoadError from "../../components/dashboard/ui/LoadError";
import PageHeader from "../../components/dashboard/ui/PageHeader";
import Panel from "../../components/dashboard/ui/Panel";
import WeekReview from "../../components/review/WeekReview";
import { recordEvent } from "../../api/services/notifications.service";
import { useWeeklyReview } from "../../hooks/useWeeklyReview";
import { addDays, formatShortDate } from "../../utils/date";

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

      <WeekReview review={review} onSave={save} isSaving={isSaving} error={saveError?.message ?? null} />
    </div>
  );
}
