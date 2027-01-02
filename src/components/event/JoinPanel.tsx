import { useId, useState } from "react";

import GameScreen from "./GameScreen";
import { gameLink } from "./gameStyles";
import type { EventTheme } from "./themes";
import { useTakePart } from "../../hooks/useLiveEvents";
import { useUser } from "../../hooks/useUser";
import type { HabitDTO, Lane, LiveEvent, Participation } from "../../types";

/** The same as in the backend's LiveEventService. */
const MAX_HABITS = 3;

interface Props {
  event: LiveEvent;
  participation: Participation;
  theme: EventTheme;
  /** What they can choose from. */
  habits: HabitDTO[];
  /** The one to start with, when they just made it for this. */
  habitId?: string;
  onDone: () => void;
  onClose: () => void;
  onNewHabit: () => void;
}

const option = "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-2.5 text-left has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white";

/** Changing what they chose on the way in, while that's possible: which habits, which lane and what others see. */
export default function JoinPanel({ event, participation, theme, habits, habitId, onDone, onClose, onNewHabit }: Props) {
  const ids = useId();
  const { user } = useUser();
  const { change, isSaving, error } = useTakePart(event.id);
  const replacing = participation.needsHabit && !participation.canChoose;
  const first = habits.find((habit) => habit.habitId === habitId) ?? habits.find(({ plannedToday }) => plannedToday) ?? habits[0];
  const [chosen, setChosen] = useState<string[]>(() => {
    const before = participation.habitIds;
    if (before.length === 0) return first ? [first.habitId] : [];
    return habitId && !before.includes(habitId) && before.length < MAX_HABITS ? [...before, habitId] : before;
  });
  const [lane, setLane] = useState<Lane>(participation.lane);
  const [showName, setShowName] = useState(participation.showName);
  const firstName = user?.name?.trim().split(/\s+/)[0];

  const toggle = (id: string) => setChosen((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now, id]));

  const save = async () => {
    try {
      await change(replacing ? { habitIds: chosen } : { habitIds: chosen, lane, showName });
    } catch {
      return; // shown below through `error`
    }
    onDone();
  };

  return (
    <GameScreen
      theme={theme}
      title={replacing ? "Bring another habit." : "Your setup"}
      action={isSaving ? "One moment..." : "Save"}
      busy={isSaving || chosen.length === 0}
      onAction={() => void save()}
      onClose={onClose}
    >
      <div className="mt-6 w-full space-y-7 text-left">
        <fieldset>
          <legend className="text-lg font-bold">Which habit do you play with?</legend>
          <p className="mb-3 text-sm text-white/85">One is plenty. More habits don't give a better score.</p>
          <div className="max-h-64 space-y-2 overflow-y-auto p-1">
            {habits.map(({ habitId: id, title }) => {
              const on = chosen.includes(id);
              return (
                <label key={id} className={`${option} ${on ? "bg-sun font-bold text-night" : "bg-dusk"}`}>
                  <input type="checkbox" checked={on} disabled={!on && chosen.length >= MAX_HABITS} onChange={() => toggle(id)} className="h-5 w-5 shrink-0 accent-night" />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{title}</span>
                </label>
              );
            })}
          </div>
          <button type="button" onClick={onNewHabit} className={`mt-2 cursor-pointer text-sm ${gameLink}`}>
            Or plan a new one
          </button>
        </fieldset>

        {!replacing && (
          <fieldset>
            <legend className="text-lg font-bold">Your lane</legend>
            <p className="mb-3 text-sm text-white/85">You're ranked with people working on the same kind of thing.</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(theme.lanes) as Lane[]).map((id) => (
                <label key={id} className={`${option} w-auto! ${id === lane ? "bg-sky font-bold text-night" : "bg-dusk"}`}>
                  <input type="radio" name={`${ids}-lane`} checked={id === lane} onChange={() => setLane(id)} className="h-4 w-4 accent-night" />
                  {theme.lanes[id].name}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {!replacing && (
          <div>
            <label className={`${option} bg-dusk`}>
              <input type="checkbox" checked={showName} onChange={() => setShowName((on) => !on)} className="h-5 w-5 shrink-0 accent-lime" />
              Show my first name{firstName ? `, ${firstName},` : ""} on the leaderboard
            </label>
            <p className="mt-2 text-sm text-white/85">
              Otherwise you're "Player" and a number. Others in the event see your avatar, score, XP and achievements. Never your habits.
            </p>
          </div>
        )}
        {error && (
          <p role="alert" className="rounded-lg bg-white p-4 font-semibold text-night">
            {error.kind === "network"
              ? "The gate didn't open. Check your connection and try again."
              : error.kind === "invalid"
                ? "Pick a habit with at least two planned days before this ends."
                : error.kind === "conflict"
                  ? `${event.name} didn't let you change that just now, and nothing was changed. Close this and reload the page to see what's possible.`
                  : error.message}
          </p>
        )}
      </div>
    </GameScreen>
  );
}
