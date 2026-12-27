import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";

import Button from "../dashboard/ui/Button";
import Panel from "../dashboard/ui/Panel";
import SectionHeading from "../dashboard/ui/SectionHeading";
import Select from "../dashboard/ui/Select";
import { toApiError } from "../../api/errors";
import { useSquadActions } from "../../hooks/useSquads";
import SharingOptions from "./SharingOptions";
import { joinSquad } from "../../api/services/squads.service";
import { NOTHING_SHARED } from "../../utils/plan";
import type { HabitDTO, JoinMode } from "../../types";

interface Props {
  /** Habits that aren't in a squad yet. At least one. */
  habits: HabitDTO[];
  initialHabitId: string | null;
  /** From an invite link. */
  initialCode: string;
}

/** Share one habit with other people. Nothing is shared until one of the buttons here is pressed. */
export default function JoinSquad({ habits, initialHabitId, initialCode }: Props) {
  const { change, isPending } = useSquadActions();
  const [chosenId, setChosenId] = useState(initialHabitId);
  const [code, setCode] = useState(initialCode);
  const [name, setName] = useState("");
  const [sharing, setSharing] = useState(NOTHING_SHARED);
  const [error, setError] = useState("");
  const habit = habits.find((h) => h.habitId === chosenId) ?? habits[0];

  const submit = async (mode: JoinMode, success: string) => {
    setError("");
    try {
      await change(() =>
        joinSquad({
          habitId: habit.habitId,
          mode,
          sharing,
          inviteCode: mode === "CODE" ? code : undefined,
          name: mode === "INVITE" ? name.trim() || undefined : undefined,
        }),
      );
      setCode("");
      setName("");
      setSharing(NOTHING_SHARED);
      toast.success(success);
    } catch (e) {
      const { kind, message } = toApiError(e);
      if (mode === "CODE" && kind === "not-found") setError("We don't know that code. Check it with whoever sent it.");
      else if (mode === "CODE" && kind === "conflict") setError("That squad is full, or you're already in it.");
      else setError(message);
    }
  };

  const handleCode = (e: FormEvent) => {
    e.preventDefault();
    if (code.trim()) void submit("CODE", "You're in.");
  };

  return (
    <section>
      <SectionHeading title="Do a habit with others" />
      <Panel className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3 text-base text-gray-700">
          Bring
          {habits.length > 1 ? (
            <Select
              ariaLabel="Habit to bring"
              value={habit.habitId}
              onChange={setChosenId}
              options={habits.map((h) => ({ value: h.habitId, label: h.title }))}
            />
          ) : (
            <span className="font-semibold text-gray-900 [overflow-wrap:anywhere]">{habit.title}</span>
          )}
        </div>
        <div className="mt-5">
          <SharingOptions sharing={sharing} onChange={setSharing} disabled={isPending} />
        </div>

        <div className="mt-5 grid gap-6 border-t border-gray-100 pt-5 sm:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit("INVITE", "Squad ready. Send someone the link.");
            }}
          >
            <p className="font-semibold text-gray-900">People you know</p>
            <p className="mt-0.5 text-sm text-gray-600">Private. Only people with your link can join.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Squad name (optional)"
                aria-label="Squad name"
                maxLength={60}
                className="h-10 min-w-0 flex-1 rounded-full border border-gray-200 px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-500"
              />
              <Button type="submit" disabled={isPending}>
                Start a squad
              </Button>
            </div>
          </form>
          <div>
            <p className="font-semibold text-gray-900">People with a similar goal</p>
            <p className="mt-0.5 text-sm text-gray-600">We'll match you with up to three others. You won't know them.</p>
            <Button className="mt-3" disabled={isPending} onClick={() => submit("MATCH", "You're in a squad.")}>
              Match me
            </Button>
          </div>
        </div>

        <form onSubmit={handleCode} className="mt-5 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-5">
          <label htmlFor="invite-code" className="text-sm text-gray-600">
            Have an invite code?
          </label>
          <input
            id="invite-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="ABCD-1234"
            maxLength={12}
            autoComplete="off"
            className="h-10 w-36 rounded-full border border-gray-200 px-4 font-mono text-sm uppercase outline-none transition placeholder:text-gray-400 focus:border-green-500"
          />
          <Button type="submit" disabled={isPending || !code.trim()}>
            Join
          </Button>
        </form>

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}
      </Panel>
    </section>
  );
}
