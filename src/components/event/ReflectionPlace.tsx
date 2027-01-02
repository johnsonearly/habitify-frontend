import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";

import Art from "./Art";
import Zone from "./Zone";
import { gameButton, gameLink, onBright } from "./gameStyles";
import type { GameProps } from "./Game";
import LoadError from "../dashboard/ui/LoadError";
import WeekReview from "../review/WeekReview";
import { recordEvent } from "../../api/services/notifications.service";
import { useWeeklyReview } from "../../hooks/useWeeklyReview";
import { addDays, formatShortDate } from "../../utils/date";

/** The weekly review without leaving the event. Saving it completes the weekly quest, which the backend decides. */
export default function ReflectionPlace({ event, participation, theme }: GameProps) {
  const [params] = useSearchParams();
  const { review, isLoading, error, refetch, save, isSaving, saveError } = useWeeklyReview(params.get("week"));
  const weekStart = review?.weekStart;
  const quest = participation.week?.quests.find((one) => one.quest === "REFLECT");
  const here = `/events/${event.id}`;

  useEffect(() => {
    if (weekStart) recordEvent("WEEKLY_REFLECTION_VIEWED");
  }, [weekStart]);

  return (
    <Zone level={1} className={`bg-sky text-night ${onBright}`} title="Your week">
      <div className="max-w-3xl">
        <div className="-mt-2 mb-7 flex items-center gap-3">
          <Art parts={theme.art.mascot(quest?.completed ? "cheering" : "thinking")} className="h-20 w-16 shrink-0" />
          <p role="status" className="rounded-xl bg-white px-4 py-2.5 text-lg font-bold leading-snug">
            {quest?.completed ? `Reflection done, +${quest.xp} XP. That's how you get better.` : "Quick look back. What worked, and what got in the way?"}
          </p>
        </div>
        {review && (
          <p className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 font-semibold">
            {formatShortDate(review.weekStart)} to {formatShortDate(review.weekEnd)}
            <Link to={`${here}/reflection?week=${addDays(review.weekStart, -7)}`} className={gameLink}>
              The week before
            </Link>
          </p>
        )}
        <div className="rounded-xl bg-canvas p-4 text-gray-900 sm:p-7">
          {isLoading ? (
            <p role="status">Looking back over your week...</p>
          ) : error || !review ? (
            error && <LoadError title="We couldn't load your week" error={error} onRetry={refetch} />
          ) : (
            <div className="space-y-10">
              <WeekReview review={review} onSave={save} isSaving={isSaving} error={saveError?.message ?? null} savedNote="Saved." />
            </div>
          )}
        </div>
        <Link to={`${here}/quests`} className={`mt-8 ${gameButton("sun")}`}>
          Back to my quests
        </Link>
      </div>
    </Zone>
  );
}
