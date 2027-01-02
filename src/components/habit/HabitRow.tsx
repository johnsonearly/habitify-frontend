import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Clock, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";

import CheckMark from "./CheckMark";
import Button from "../dashboard/ui/Button";
import Streak from "../dashboard/ui/Streak";
import WeekStrip from "./WeekStrip";
import { formatClock, formatDay, todayIso } from "../../utils/date";
import { themeOf } from "../event/themes";
import { doneMessage } from "../../utils/encourage";
import { describeCue, describePlace, describeSchedule } from "../../utils/plan";
import { usePendingCheckIns } from "../../hooks/usePendingCheckIns";
import type { HabitActions } from "../../hooks/useHabitActions";
import type { HabitDTO } from "../../types";

interface Props {
  habit: HabitDTO;
  actions: HabitActions;
  /** The Habits page also shows the schedule, the last week and what's next. */
  detailed?: boolean;
  /** Off for sample habits, which have no page of their own. */
  linked?: boolean;
}

let turn = new Date().getDate(); // where in the list of messages to go on

const textButton =
  "mt-1 cursor-pointer rounded text-sm font-medium text-gray-500 underline underline-offset-4 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:opacity-50 pointer-coarse:py-2 pointer-coarse:pr-4";

/** "After I finish breakfast · 20 min · at home" */
const planLine = (habit: HabitDTO) =>
  [
    habit.plannedAt && formatClock(habit.plannedAt),
    habit.cue && describeCue(habit.cue),
    habit.milestoneTarget ?? (habit.targetMinutes > 0 && `${habit.targetMinutes} min`),
    habit.location && describePlace(habit.location),
  ]
    .filter(Boolean)
    .join(" · ");

export default function HabitRow({ habit, actions, detailed = false, linked = true }: Props) {
  const [burst, setBurst] = useState(false);
  const [justDone, setJustDone] = useState<{ xp: number | null; message: string } | null>(null);
  const [showOptions, setShowOptions] = useState(false);
  const circleRef = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);

  const pending = actions.pendingId === habit.habitId;
  const done = habit.completedToday;
  const skipped = habit.todayStatus === "SKIPPED";
  const small = habit.todayStatus === "MINIMUM";
  // Tapped without a connection. It isn't saved, so it never looks done.
  const kept = usePendingCheckIns(({ items }) => items.find((item) => item.habitId === habit.habitId && item.state === "waiting"));
  const sending = usePendingCheckIns(({ sendingId }) => sendingId === habit.habitId);
  const waiting = kept !== undefined && !done;
  const canCheckIn = habit.plannedToday && !done && !waiting;
  const isOpen = canCheckIn && !skipped && !small;

  const checkIn = async (minimum = false) => {
    // Only celebrate once the backend confirms the check-in.
    const saved = await actions.checkIn(habit.habitId, minimum);
    if (!saved) return;
    setBurst(true);
    const event = saved.reward?.event;
    const theme = themeOf(event?.theme);
    setJustDone({
      xp: saved.reward?.xp ?? null,
      message: event?.quests.length ? "Quest completed!" : minimum ? "You kept it going." : doneMessage(habit, saved, turn++, event && theme && { done: event.done, reactions: theme.reactions }),
    });
  };

  const undo = () => {
    refocus.current = true;
    setJustDone(null);
    void actions.undoCheckIn(habit.habitId);
  };

  // The undo button is gone afterwards, so move keyboard users to the control they can use next.
  useEffect(() => {
    if (pending || !refocus.current) return;
    refocus.current = false;
    circleRef.current?.focus();
  }, [pending]);

  const news = (done || small) && !waiting ? justDone : null;
  const earned = news?.xp ? (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15, ease: "easeOut" }}
      className="ml-2 inline-block rounded-full bg-green-100 px-2 text-sm font-semibold tabular-nums text-green-800"
    >
      +{news.xp} XP
    </motion.span>
  ) : null;

  const details = planLine(habit);
  const next = habit.nextDate && habit.nextDate !== todayIso() ? `Next: ${formatDay(habit.nextDate)}` : null;

  return (
    <li className={`px-4 py-5 transition-colors duration-300 sm:px-6 ${done ? "bg-green-50/50" : ""} ${done && news ? "motion-safe:animate-done" : ""}`}>
      <p role="status" className="sr-only">
        {news && `${habit.title}: saved. ${news.message}${news.xp ? ` You earned ${news.xp} XP.` : ""}`}
      </p>
      <div className="flex items-start gap-4">
        {/* The check-in control: a circle that fills in when you're done */}
        <motion.button
          ref={circleRef}
          type="button"
          onClick={() => checkIn()}
          data-tour="check-in"
          disabled={!canCheckIn || pending}
          aria-busy={pending}
          whileTap={!canCheckIn || pending ? undefined : { scale: 0.88 }}
          aria-label={done ? `${habit.title} completed` : waiting ? `${habit.title}, check-in waiting for a connection` : small ? `Record the full session of ${habit.title}` : canCheckIn ? `Check in ${habit.title}` : `${habit.title}, not planned today`}
          title={done || waiting ? undefined : pending ? "Checking in..." : canCheckIn ? "Check in" : "Not planned today"}
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 sm:h-9 sm:w-9 ${
            done
              ? "cursor-default border-green-600 bg-green-600 text-white"
              : waiting
                ? "cursor-default border-dashed border-gray-400 text-gray-500"
              : small
                ? "cursor-pointer border-green-600 bg-white text-green-600 hover:bg-green-50"
                : canCheckIn
                ? "cursor-pointer border-gray-300 text-transparent hover:border-green-600 hover:bg-green-50 hover:text-green-600"
                : "cursor-default border-dashed border-gray-200 text-transparent"
          }`}
        >
          {burst && (
            <motion.span
              aria-hidden="true"
              initial={{ scale: 1, opacity: 0.35 }}
              animate={{ scale: 2, opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              onAnimationComplete={() => setBurst(false)}
              className="absolute inset-0 rounded-full bg-green-600"
            />
          )}
          {pending ? (
            <LoaderCircle className="h-5 w-5 animate-spin text-green-600" aria-hidden="true" />
          ) : waiting ? (
            <Clock className="h-5 w-5" aria-hidden="true" />
          ) : (
            <>
              {!done && <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />}
              <CheckMark shown={done} />
            </>
          )}
        </motion.button>

        <div className="min-w-0 flex-1">
          <div data-tour="plan">
            {linked ? (
              <Link
                to={`/habits/${habit.habitId}`}
                className="block text-base font-semibold text-gray-900 [overflow-wrap:anywhere] hover:text-green-700 pointer-coarse:-my-2 pointer-coarse:py-2.5"
              >
                {habit.title}
              </Link>
            ) : (
              <p className="text-base font-semibold text-gray-900 [overflow-wrap:anywhere]">{habit.title}</p>
            )}

            {detailed && <p className="mt-0.5 text-sm text-gray-600">{describeSchedule(habit)}</p>}

            {waiting ? (
              <p className="mt-1 text-sm text-gray-600">
                {sending ? "Saving..." : `${kept.minimum ? "Small version waiting" : "Waiting"} for a connection. Not saved yet.`}
              </p>
            ) : small ? (
              <p className="mt-1 text-sm text-gray-600">
                <span className="font-medium text-green-700">Small version done.</span>
                {earned} Got more in you? Tap the circle for the
                full session.
              </p>
            ) : done ? (
              <p className="mt-1 text-sm font-medium text-green-700">
                Done for today. {news?.message}
                {earned}
              </p>
            ) : (
              details && <p className="mt-1 text-sm text-gray-600 [overflow-wrap:anywhere]">{details}</p>
            )}
          </div>

          {waiting && !sending && (
            <button
              type="button"
              onClick={() => actions.cancelPending(habit.habitId)}
              aria-label={`Cancel the waiting check-in for ${habit.title}`}
              className={textButton}
            >
              Cancel
            </button>
          )}

          {(done || small) && !waiting && (
            <button
              type="button"
              onClick={undo}
              disabled={pending}
              aria-label={`Undo check-in for ${habit.title}`}
              className={textButton}
            >
              Undo
            </button>
          )}

          {skipped && (
            <p className="mt-1 text-sm text-gray-600">Skipped today. If things change, you can still check in.</p>
          )}
          {habit.paused && <p className="mt-1 text-sm text-gray-600">Paused. Nothing is planned until you pick it up again.</p>}
          {habit.paused && detailed && (
            <Button size="sm" className="mt-2" disabled={pending} onClick={() => actions.resume(habit.habitId)}>
              Resume
            </Button>
          )}
          {detailed && next && <p className="mt-1 text-sm text-gray-600">{next}</p>}

          {detailed && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <WeekStrip days={habit.lastSevenDays} />
              {habit.last7Days.planned > 0 && (
                <span className="text-sm text-gray-600">
                  {habit.last7Days.completed} of {habit.last7Days.planned} planned
                  {habit.last7Days.minimum > 0 && `, ${habit.last7Days.minimum} small`}
                </span>
              )}
            </div>
          )}

          {isOpen && (
            <button
              type="button"
              onClick={() => setShowOptions((open) => !open)}
              aria-expanded={showOptions}
              className="mt-2 cursor-pointer rounded text-sm font-medium text-gray-500 underline-offset-4 hover:text-gray-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 pointer-coarse:py-2"
            >
              {showOptions ? "Never mind" : "Can't do it as planned?"}
            </button>
          )}
        </div>

        {habit.streak > 1 && <Streak days={habit.streak} />}
      </div>

      {isOpen && showOptions && (
        <div className="mt-4 space-y-3 sm:pl-13">
          {habit.minimumAction && (
            <div className="rounded-xl bg-gray-50 px-4 py-3">
              <p className="text-sm text-gray-700 [overflow-wrap:anywhere]">
                Small version: <span className="font-semibold text-gray-900">{habit.minimumAction}</span>
              </p>
              <Button size="sm" className="mt-2" disabled={pending} onClick={() => checkIn(true)}>
                I did the small version
              </Button>
            </div>
          )}

          {habit.backupPlan && (
            <p className="text-sm text-gray-700 [overflow-wrap:anywhere]">
              Your plan B: <span className="font-semibold text-gray-900">{habit.backupPlan}</span>
            </p>
          )}

          {habit.rescheduleOptions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-gray-600">Move it to</span>
              {habit.rescheduleOptions.map((date) => (
                <Button
                  key={date}
                  size="sm"
                  disabled={pending}
                  onClick={() => actions.reschedule(habit.habitId, todayIso(), date)}
                >
                  {formatDay(date)}
                </Button>
              ))}
            </div>
          )}

          <Button size="sm" disabled={pending} onClick={() => actions.skip(habit.habitId, todayIso())}>
            Skip today
          </Button>
        </div>
      )}
    </li>
  );
}
