import { Check, Clock, LoaderCircle } from "lucide-react";

import { gameButton, gameLink, onBright } from "./gameStyles";
import { usePendingCheckIns } from "../../hooks/usePendingCheckIns";
import { describeCue } from "../../utils/plan";
import type { HabitActions } from "../../hooks/useHabitActions";
import type { HabitDTO } from "../../types";

interface Props {
  habit: HabitDTO;
  actions: HabitActions;
  onCheckIn: (habit: HabitDTO, minimum?: boolean) => void;
}

/** One of today's habits as something to do. It's the same check-in as on the dashboard, and counts there too. */
export default function Mission({ habit, actions, onCheckIn }: Props) {
  const { habitId, title, completedToday: done, todayStatus, minimumAction } = habit;
  const small = todayStatus === "MINIMUM" && !done;
  const busy = actions.pendingId === habitId;
  const waiting = usePendingCheckIns(({ items }) => items.some((item) => item.habitId === habitId && item.state === "waiting")) && !done;
  const settled = done || small || waiting;

  return (
    <li className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl p-4 sm:p-5 ${done ? "bg-lime text-night" : "bg-night text-white"} ${done ? onBright : ""} transition-colors duration-500`}>
      <div className="min-w-0 flex-[1_1_12rem]">
        <h3 className="text-lg font-bold leading-snug [overflow-wrap:anywhere]">{title}</h3>
        <p className="mt-0.5 text-sm [overflow-wrap:anywhere]">
          {waiting
            ? "Waiting for a connection. Not saved yet."
            : done
              ? "Done for today."
              : small
                ? "Small version done. The full session is still there if you want it."
                : todayStatus === "SKIPPED"
                  ? "Skipped today. You can still do it."
                  : habit.cue
                    ? describeCue(habit.cue)
                    : "Any time today."}
        </p>
        {settled && (
          <button
            type="button"
            disabled={busy}
            onClick={() => (waiting ? actions.cancelPending(habitId) : void actions.undoCheckIn(habitId))}
            aria-label={`${waiting ? "Cancel the waiting check-in" : "Undo check-in"} for ${title}`}
            className={`mt-1 cursor-pointer text-sm ${gameLink}`}
          >
            {waiting ? "Cancel" : "Undo"}
          </button>
        )}
        {!settled && minimumAction && (
          <button type="button" disabled={busy} onClick={() => onCheckIn(habit, true)} className={`mt-2 cursor-pointer text-left text-sm [overflow-wrap:anywhere] ${gameLink}`}>
            I did the small version: {minimumAction}
          </button>
        )}
      </div>
      {done ? (
        <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-night text-lime">
          <Check className="h-7 w-7" strokeWidth={4} />
        </span>
      ) : waiting ? (
        <Clock className="h-8 w-8 shrink-0" aria-hidden="true" />
      ) : (
        <button type="button" disabled={busy} aria-busy={busy} aria-label={`I did it: ${title}`} onClick={() => onCheckIn(habit)} className={`shrink-0 max-sm:w-full ${gameButton("sun")}`}>
          {busy ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : small ? "Full session done" : "I did it"}
        </button>
      )}
    </li>
  );
}
