import { useState } from "react";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Button from "../dashboard/ui/Button";
import Panel from "../dashboard/ui/Panel";
import { recordEvent } from "../../api/services/notifications.service";
import { formatDay } from "../../utils/date";
import { REASON_LABELS } from "../../utils/plan";
import type { HabitActions } from "../../hooks/useHabitActions";
import type { HabitDTO, MissReason } from "../../types";

interface Props {
  habits: HabitDTO[];
  actions: HabitActions;
}

type Fix = "move" | "shorter" | "minimum" | "time" | "place" | "cue" | "reminder" | "backup" | "pause" | "stop";

/** The fixes worth offering first for each reason. The rest are one tap away. */
const FIXES: Record<Exclude<MissReason, "NOT_MOTIVATED">, { hint: string; fixes: Fix[] }> = {
  FORGOT: { hint: "Easily done.", fixes: ["reminder", "cue", "move"] },
  NO_TIME: { hint: "Some days are like that.", fixes: ["shorter", "minimum", "move"] },
  TIRED: { hint: "Rest matters too.", fixes: ["time", "minimum", "move"] },
  TOO_DIFFICULT: { hint: "Then let's make it easier to start.", fixes: ["shorter", "minimum"] },
  SCHEDULE_CHANGED: { hint: "Then the plan can change too.", fixes: ["time", "move", "backup"] },
  UNEXPECTED: { hint: "That happens, and it says nothing about the plan.", fixes: ["move", "pause"] },
  NO_LONGER_WANT: { hint: "That's a fair decision. You can take a break or let it go.", fixes: ["pause", "stop"] },
  OTHER: { hint: "No problem.", fixes: ["move", "time"] },
};
const ALL_FIXES: Fix[] = ["shorter", "minimum", "time", "place", "reminder", "cue", "backup", "pause", "stop"];
type OfferedReason = keyof typeof FIXES;

const DISMISSED_KEY = "recovery_dismissed";
const missKey = (habit: HabitDTO) => `${habit.habitId}:${habit.missedDate}`;

const readDismissed = (): string[] => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(DISMISSED_KEY) ?? "[]");
    return Array.isArray(stored) ? stored.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
};

/**
 * Shown when a planned day went by without a record. Always optional: closing it records nothing,
 * and no answer changes the plan by itself. Changes are only made on the edit page, when saved.
 */
export default function RecoveryCard({ habits, actions }: Props) {
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(readDismissed);
  const [showAll, setShowAll] = useState(false);
  const [answer, setAnswer] = useState<{ key: string; reason: OfferedReason } | null>(null);

  // One at a time, most recent first, so a rough week doesn't turn into a list of failures.
  const habit = habits
    .filter((h) => h.missedDate && !dismissed.includes(missKey(h)))
    .sort((a, b) => b.missedDate!.localeCompare(a.missedDate!))[0];
  if (!habit?.missedDate) return null;

  const { habitId, missedDate } = habit;
  const reason = answer?.key === missKey(habit) ? answer.reason : null;
  const pending = actions.pendingId === habitId;

  const dismiss = () => {
    const next = [...dismissed, missKey(habit)].slice(-50);
    setDismissed(next);
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
  };

  const choose = (value: OfferedReason) => {
    recordEvent("RECOVERY_STARTED", habitId);
    setShowAll(false);
    setAnswer({ key: missKey(habit), reason: value });
  };
  const carryOn = () => reason && actions.skip(habitId, missedDate, reason);
  /** Saves the answer, then opens the plan. Nothing in the plan changes until the user saves it there. */
  const saveThenOpen = async (path: string, message: string) => {
    if (reason && (await actions.skip(habitId, missedDate, reason, message))) navigate(path);
  };
  const adjust = (field: string) => saveThenOpen(`/habits/${habitId}/edit#${field}`, "Noted. Let's adjust the plan.");
  const pause = async () => {
    if (reason && (await actions.skip(habitId, missedDate, reason, "Noted."))) await actions.pause(habitId);
  };

  const LABELS: Record<Exclude<Fix, "move">, { label: string; run: () => void } | null> = {
    // With stages, the stage sets the amount.
    shorter: habit.milestoneTarget ? null : { label: "Make it shorter", run: () => adjust("duration") },
    minimum: { label: habit.minimumAction ? "Change the small version" : "Add a small version", run: () => adjust("minimum") },
    time: { label: "Change days or time", run: () => adjust("time") },
    place: { label: "Change the place", run: () => adjust("place") },
    cue: { label: habit.cue ? "Change what it follows" : "Link it to my routine", run: () => adjust("cue") },
    reminder: { label: habit.reminderMinutesBefore === null ? "Add a reminder" : "Change the reminder", run: () => adjust("reminder") },
    backup: { label: habit.backupPlan ? "Change my plan B" : "Make a plan B", run: () => adjust("backup") },
    pause: { label: "Pause it for now", run: pause },
    stop: { label: "Stop this habit", run: () => saveThenOpen(`/habits/${habitId}#finish`, "Noted.") },
  };

  const renderFix = (fix: Fix) => {
    if (fix === "move") {
      return habit.rescheduleOptions.slice(0, 3).map((date) => (
        <Button key={date} size="sm" disabled={pending} onClick={() => actions.reschedule(habitId, missedDate, date, reason ?? undefined)}>
          Do it {formatDay(date)}
        </Button>
      ));
    }
    const option = LABELS[fix];
    return (
      option && (
        <Button key={fix} size="sm" disabled={pending} onClick={option.run}>
          {option.label}
        </Button>
      )
    );
  };

  return (
    <section aria-label="Missed session">
      <Panel className="px-4 py-5 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-900 [overflow-wrap:anywhere]">
              {habit.title} didn't get a check-in {formatDay(missedDate)}.
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              {reason
                ? `${FIXES[reason].hint} ${reason === "NO_LONGER_WANT" ? "" : "What would make the next attempt easier?"}`
                : "One gap doesn't undo anything. What got in the way?"}
            </p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close without answering"
            className="-mr-2 -mt-1 cursor-pointer rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-700 focus-visible:outline-2 focus-visible:outline-green-600"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {reason ? (
            <>
              {FIXES[reason].fixes.map(renderFix)}
              {showAll && ALL_FIXES.filter((fix) => !FIXES[reason].fixes.includes(fix)).map(renderFix)}
              <Button size="sm" variant="primary" disabled={pending} onClick={carryOn}>
                {habit.nextDate ? `Carry on ${formatDay(habit.nextDate)}` : "Carry on"}
              </Button>
              {!showAll && (
                <Button size="sm" className="border-transparent" onClick={() => setShowAll(true)}>
                  More options
                </Button>
              )}
              <Button size="sm" className="border-transparent" onClick={() => setAnswer(null)}>
                Back
              </Button>
            </>
          ) : (
            (Object.keys(FIXES) as OfferedReason[]).map((value) => (
              <Button key={value} size="sm" onClick={() => choose(value)}>
                {REASON_LABELS[value]}
              </Button>
            ))
          )}
        </div>
      </Panel>
    </section>
  );
}
