import { useState, type FormEvent } from "react";

import { PartyPopper } from "lucide-react";

import Button from "../dashboard/ui/Button";
import ProgressBar from "../dashboard/ui/ProgressBar";
import { setSquadGoal } from "../../api/services/squads.service";
import { useSquadActions } from "../../hooks/useSquads";
import type { Squad } from "../../types";

const inputClass =
  "h-10 rounded-full border border-gray-200 px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-500";

/** One number everyone works on together. It never shows who did how much. */
export default function SquadGoal({ squad }: { squad: Squad }) {
  const { run, isPending } = useSquadActions();
  const [editing, setEditing] = useState(false);
  const [intention, setIntention] = useState("");
  const [target, setTarget] = useState("");
  const { weeklyTarget, weeklyIntention, weeklyDone } = squad;
  const isSet = weeklyTarget !== null || weeklyIntention !== null;
  if (!isSet && !squad.canSetGoal) return null;

  const open = () => {
    setIntention(weeklyIntention ?? "");
    setTarget(weeklyTarget?.toString() ?? "");
    setEditing(true);
  };
  const save = async (nextIntention: string, nextTarget: string) => {
    const saved = await run(
      () => setSquadGoal(squad.id, nextIntention.trim() || null, nextTarget ? Number(nextTarget) : null),
      "Saved for this squad.",
    );
    if (saved) setEditing(false);
  };

  if (editing) {
    return (
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          void save(intention, target);
        }}
        className="space-y-4 border-b border-gray-100 px-4 py-5 sm:px-6"
      >
        {squad.inviteOnly && (
          <label className="block text-sm text-gray-700">
            What are you all aiming for this week?
            <input
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              placeholder="Get through revision week together"
              maxLength={160}
              className={`mt-1.5 block w-full ${inputClass}`}
            />
          </label>
        )}
        <label className="flex flex-wrap items-center gap-2 text-sm text-gray-700">
          Together, complete
          <input
            type="number"
            min={1}
            max={500}
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            aria-label="Sessions this week"
            className={`w-24 ${inputClass}`}
          />
          sessions this week
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="sm" variant="primary" disabled={isPending}>
            Save
          </Button>
          {isSet && (
            <Button size="sm" disabled={isPending} onClick={() => save("", "")}>
              Clear
            </Button>
          )}
          <Button size="sm" className="border-transparent" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b border-gray-100 px-4 py-5 sm:px-6">
      {isSet ? (
        <div className="min-w-0 flex-1 basis-56">
          {weeklyIntention && <p className="font-semibold text-gray-900 [overflow-wrap:anywhere]">{weeklyIntention}</p>}
          {weeklyTarget !== null && (
            <>
              <p className="mt-0.5 text-sm text-gray-600">
                {weeklyDone >= weeklyTarget && (
                  <PartyPopper className="mr-1.5 inline h-5 w-5 align-text-bottom text-green-600" aria-hidden="true" />
                )}
                {weeklyDone >= weeklyTarget
                  ? `You got there together: ${weeklyDone} sessions this week.`
                  : `${weeklyDone} of ${weeklyTarget} sessions together this week. Counts people who share theirs.`}
              </p>
              <ProgressBar value={Math.min(weeklyDone, weeklyTarget)} max={weeklyTarget} label="Squad goal this week" className="mt-2.5 h-2" />
            </>
          )}
        </div>
      ) : (
        <p className="text-sm text-gray-600">Want something to aim for together this week?</p>
      )}
      {squad.canSetGoal && (
        <Button size="sm" onClick={open}>
          {isSet ? "Change" : "Set a goal"}
        </Button>
      )}
    </div>
  );
}
