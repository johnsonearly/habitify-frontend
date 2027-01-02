import { useState, type ReactNode } from "react";

import Art from "../Art";
import type { EventTheme } from "../themes";
import Pick from "./Pick";
import { LANE_IDEAS } from "./plans";
import { MINUTE_OPTIONS, minimumSuggestions } from "../../createhabit/suggestions";
import { hasPlans } from "../../../utils/events";
import { EVERY_DAY, WEEK, WEEKDAYS } from "../../../utils/plan";
import type { HabitDTO, HabitPlan, Lane, PreferredTime } from "../../../types";

// What is below the host in each scene about the habit itself. All of them change the same plan as the usual form.

/** The same as in the backend's LiveEventService. */
const MAX_HABITS = 3;

const field = "h-14 w-full rounded-lg bg-white px-4 text-lg text-night outline-none placeholder:text-night/55 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sun";

interface PlanProps {
  plan: HabitPlan;
  onChange: (changes: Partial<HabitPlan>) => void;
}

const Part = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) => (
  <fieldset className="min-w-0">
    <legend className="text-lg font-bold">{title}</legend>
    {hint && <p className="text-sm text-white/85">{hint}</p>}
    <div className="mt-3">{children}</div>
  </fieldset>
);

export function LaneScene({ theme, lane, onPick }: { theme: EventTheme; lane: Lane | null; onPick: (lane: Lane) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(Object.keys(theme.lanes) as Lane[]).map((id) => (
        <Pick key={id} on={lane === id} onClick={() => onPick(id)} className="group flex items-center gap-4 p-3 text-left sm:p-4">
          <Art parts={theme.art.lane[id]()} className="h-14 w-16 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:scale-110 sm:h-16 sm:w-20" />
          <span>
            <span className="block font-game text-lg uppercase leading-tight">{theme.lanes[id].name}</span>
            <span className="mt-0.5 block text-sm font-medium">{theme.lanes[id].text}</span>
          </span>
        </Pick>
      ))}
    </div>
  );
}

export function MissionScene({ plan, onChange, lane, onIdea }: PlanProps & { lane: Lane; onIdea: (idea: string) => void }) {
  return (
    <div className="space-y-5">
      <input value={plan.title} onChange={(e) => onChange({ title: e.target.value })} maxLength={100} aria-label="Your mission" placeholder="Type it in your own words" className={field} />
      <div>
        <p className="mb-3 font-semibold">Or take one of these</p>
        <div className="flex flex-wrap gap-2.5">
          {LANE_IDEAS[lane].map((idea) => (
            <Pick key={idea} on={false} onClick={() => onIdea(idea)}>
              {idea}
            </Pick>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ActionScene({ plan, onChange }: PlanProps) {
  const minutes = MINUTE_OPTIONS.includes(plan.targetMinutes) || plan.targetMinutes === 0 ? MINUTE_OPTIONS : [...MINUTE_OPTIONS, plan.targetMinutes].sort((a, b) => a - b);
  const small = minimumSuggestions(plan.title, plan.targetMinutes);
  return (
    <div className="space-y-7">
      <Part title="What you'll do">
        <input value={plan.title} onChange={(e) => onChange({ title: e.target.value })} maxLength={100} aria-label="What you'll do" className={field} />
      </Part>
      <Part title="For how long?">
        <div className="flex flex-wrap gap-2.5">
          {minutes.map((n) => (
            <Pick key={n} on={plan.targetMinutes === n} onClick={() => onChange({ targetMinutes: n })}>
              {n} min
            </Pick>
          ))}
          <Pick on={plan.targetMinutes === 0} onClick={() => onChange({ targetMinutes: 0 })}>
            No set time
          </Pick>
        </div>
      </Part>
      <Part title="And on a difficult day?" hint="Optional. This small version still counts as showing up.">
        <div className="flex flex-wrap gap-2.5">
          {small.map((text) => (
            <Pick key={text} on={plan.minimumAction === text} onClick={() => onChange({ minimumAction: plan.minimumAction === text ? "" : text })} className="px-4 py-2.5 text-left">
              {text.charAt(0).toUpperCase() + text.slice(1)}
            </Pick>
          ))}
        </div>
      </Part>
    </div>
  );
}

const TIMES: { value: PreferredTime | null; label: string }[] = [
  { value: "MORNING", label: "Morning" },
  { value: "AFTERNOON", label: "Afternoon" },
  { value: "EVENING", label: "Evening" },
  { value: null, label: "Any time" },
];

export function DaysScene({ plan, onChange }: PlanProps) {
  const { scheduledDays } = plan;
  const daily = scheduledDays.length === EVERY_DAY.length;
  const weekdays = scheduledDays.length === WEEKDAYS.length && WEEKDAYS.every((day) => scheduledDays.includes(day));
  const [picking, setPicking] = useState(!daily && !weekdays);
  const choose = (days: typeof EVERY_DAY) => {
    setPicking(false);
    onChange({ scheduledDays: days });
  };
  const exact = plan.plannedAt !== null;
  return (
    <div className="space-y-7">
      <Part title="Which days?">
        <div className="flex flex-wrap gap-2.5">
          <Pick on={!picking && daily} onClick={() => choose(EVERY_DAY)}>
            Every day
          </Pick>
          <Pick on={!picking && weekdays} onClick={() => choose(WEEKDAYS)}>
            Weekdays
          </Pick>
          <Pick on={picking} onClick={() => setPicking(true)}>
            Pick my days
          </Pick>
        </div>
        {picking && (
          <div className="mt-3 grid max-w-lg grid-cols-7 gap-1.5">
            {WEEK.map(({ value, label }) => (
              <Pick
                key={value}
                on={scheduledDays.includes(value)}
                label={label}
                onClick={() => onChange({ scheduledDays: EVERY_DAY.filter((day) => (day === value ? !scheduledDays.includes(day) : scheduledDays.includes(day))) })}
                className="text-sm"
              >
                {label.slice(0, 2)}
              </Pick>
            ))}
          </div>
        )}
      </Part>
      <Part title="What time?">
        <div className="flex flex-wrap gap-2.5">
          {TIMES.map(({ value, label }) => (
            <Pick key={label} on={!exact && plan.preferredTime === value} onClick={() => onChange({ preferredTime: value, plannedAt: null, reminderMinutesBefore: null })}>
              {label}
            </Pick>
          ))}
          <Pick on={exact} onClick={() => !exact && onChange({ plannedAt: "18:00" })}>
            Exact time
          </Pick>
        </div>
        {exact && (
          <input
            type="time"
            aria-label="Exact time"
            value={plan.plannedAt ?? ""}
            onChange={(e) => e.target.value && onChange({ plannedAt: e.target.value })}
            className={`mt-3 max-w-40 ${field}`}
          />
        )}
      </Part>
    </div>
  );
}

/** Habits they have already, so nobody has to make a new one. */
export function MineScene({ habits, chosen, onChange }: { habits: HabitDTO[]; chosen: string[]; onChange: (ids: string[]) => void }) {
  return (
    <div className="space-y-2.5">
      <p className="text-sm text-white/85">One is plenty, and you can bring up to {MAX_HABITS}. More habits don't give a better score.</p>
      {habits
        .filter((habit) => hasPlans([habit]))
        .map(({ habitId, title }) => {
          const on = chosen.includes(habitId);
          return (
            <label
              key={habitId}
              className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-lg px-4 py-2.5 font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white ${on ? "bg-sun text-night" : "bg-dusk"}`}
            >
              <input
                type="checkbox"
                checked={on}
                disabled={!on && chosen.length >= MAX_HABITS}
                onChange={() => onChange(on ? chosen.filter((id) => id !== habitId) : [...chosen, habitId])}
                className="h-5 w-5 shrink-0 accent-night"
              />
              <span className="min-w-0 [overflow-wrap:anywhere]">{title}</span>
            </label>
          );
        })}
    </div>
  );
}
