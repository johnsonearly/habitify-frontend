import { useId, useState, type ReactNode } from "react";

import MoreInfo from "../dashboard/ui/MoreInfo";
import Select from "../dashboard/ui/Select";
import SuggestionTags from "./SuggestionTags";
import {
  MINUTE_OPTIONS,
  PLACE_SUGGESTIONS,
  cueSuggestions,
  ideasFor,
  minimumSuggestions,
} from "./suggestions";
import { EVERY_DAY, WEEK, WEEKDAYS, cuePrefix } from "../../utils/plan";
import type { DayOfWeek, HabitFocus, HabitPlan, PreferredTime } from "../../types";

// The plan's fields, shared by the guided flow (one group per step) and the edit page (all at once).

interface FieldsProps {
  plan: HabitPlan;
  onChange: (changes: Partial<HabitPlan>) => void;
}

const inputClass =
  "h-12 w-full rounded-2xl border border-gray-200 bg-white px-4 text-base outline-none transition placeholder:text-gray-400 focus:border-green-500";

const choiceClass = (selected: boolean) =>
  `cursor-pointer rounded-full border text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 ${
    selected
      ? "border-green-600 bg-green-600 text-white"
      : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50"
  }`;

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={`px-4 py-2 ${choiceClass(selected)}`}>
      {children}
    </button>
  );
}

function Group({ id, label, hint, children }: { id?: string; label: string; hint?: string; children: ReactNode }) {
  const labelId = useId();
  return (
    <div id={id} role="group" aria-labelledby={labelId} className="scroll-mt-8">
      <p id={labelId} className="font-semibold text-gray-900">
        {label}
      </p>
      {hint && <p className="mt-0.5 text-sm text-gray-600">{hint}</p>}
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function ActionField({ plan, onChange, label = "What do you want to do?", focus = null }: FieldsProps & { label?: string; focus?: HabitFocus | null }) {
  return (
    <Group label={label}>
      <input
        value={plan.title}
        onChange={(e) => onChange({ title: e.target.value })}
        placeholder="Type your own, or pick one below"
        maxLength={100}
        aria-label={label}
        className={inputClass}
      />
      {!plan.title && <SuggestionTags suggestions={ideasFor(focus)} onSelect={(title) => onChange({ title })} />}
      <MoreInfo question="What makes a good habit?" className="mt-3">
        A small, specific action you can realistically repeat. “Read one chapter” is easier to keep up than “read more”.
      </MoreInfo>
    </Group>
  );
}

export function DurationField({ plan, onChange }: FieldsProps) {
  const custom = plan.targetMinutes > 0 && !MINUTE_OPTIONS.includes(plan.targetMinutes);
  return (
    <Group id="duration" label="For how long?" hint="Choose what you could manage on a busy day. You can add more later.">
      <div className="flex flex-wrap gap-2">
        {MINUTE_OPTIONS.map((minutes) => (
          <Choice
            key={minutes}
            selected={plan.targetMinutes === minutes}
            onClick={() => onChange({ targetMinutes: minutes })}
          >
            {minutes} min
          </Choice>
        ))}
        {custom && (
          <Choice selected onClick={() => {}}>
            {plan.targetMinutes} min
          </Choice>
        )}
        <Choice selected={plan.targetMinutes === 0} onClick={() => onChange({ targetMinutes: 0 })}>
          No set time
        </Choice>
      </div>
    </Group>
  );
}

function DayToggles({ plan, onChange }: FieldsProps) {
  const toggle = (day: DayOfWeek) =>
    onChange({
      scheduledDays: plan.scheduledDays.includes(day)
        ? plan.scheduledDays.filter((d) => d !== day)
        : EVERY_DAY.filter((d) => d === day || plan.scheduledDays.includes(d)),
    });

  return (
    <>
      <div className="flex gap-1.5 sm:gap-2">
        {WEEK.map(({ value, short, label }) => (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={plan.scheduledDays.includes(value)}
            onClick={() => toggle(value)}
            className={`h-10 w-10 shrink ${choiceClass(plan.scheduledDays.includes(value))}`}
          >
            {short}
          </button>
        ))}
      </div>
      {plan.scheduledDays.length === 0 && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          Pick at least one day.
        </p>
      )}
    </>
  );
}

export function DaysField({ plan, onChange }: FieldsProps) {
  return (
    <Group id="time" label="Which days?">
      <DayToggles plan={plan} onChange={onChange} />
      <div className="mt-3 flex gap-4 text-sm font-medium text-gray-600">
        <button type="button" className="cursor-pointer underline-offset-4 hover:text-gray-900 hover:underline" onClick={() => onChange({ scheduledDays: EVERY_DAY })}>
          Every day
        </button>
        <button type="button" className="cursor-pointer underline-offset-4 hover:text-gray-900 hover:underline" onClick={() => onChange({ scheduledDays: WEEKDAYS })}>
          Weekdays
        </button>
      </div>
    </Group>
  );
}

const isWeekdays = (days: DayOfWeek[]) => days.length === WEEKDAYS.length && WEEKDAYS.every((day) => days.includes(day));

/** The same choice with the two usual answers first. The seven days only appear for whoever wants them. */
export function FrequencyField({ plan, onChange }: FieldsProps) {
  const daily = plan.scheduledDays.length === EVERY_DAY.length;
  const weekdays = isWeekdays(plan.scheduledDays);
  const [picking, setPicking] = useState(!daily && !weekdays);
  const choose = (scheduledDays: DayOfWeek[]) => {
    setPicking(false);
    onChange({ scheduledDays });
  };
  return (
    <Group label="How often?">
      <div className="flex flex-wrap gap-2">
        <Choice selected={!picking && daily} onClick={() => choose(EVERY_DAY)}>
          Every day
        </Choice>
        <Choice selected={!picking && weekdays} onClick={() => choose(WEEKDAYS)}>
          Weekdays
        </Choice>
        <Choice selected={picking} onClick={() => setPicking(true)}>
          Pick days
        </Choice>
      </div>
      {picking && (
        <div className="mt-4">
          <DayToggles plan={plan} onChange={onChange} />
        </div>
      )}
    </Group>
  );
}

const PARTS: { value: PreferredTime | null; label: string }[] = [
  { value: "MORNING", label: "Morning" },
  { value: "AFTERNOON", label: "Afternoon" },
  { value: "EVENING", label: "Evening" },
  { value: null, label: "Any time" },
];

const REMINDERS = [
  { value: "none", label: "No reminder" },
  { value: "0", label: "Remind me at the time" },
  { value: "10", label: "Remind me 10 minutes before" },
  { value: "30", label: "Remind me 30 minutes before" },
  { value: "60", label: "Remind me an hour before" },
];

/** A part of the day, or an exact time. Only an exact time can have a reminder. */
export function TimeField({ plan, onChange, withReminder = true }: FieldsProps & { withReminder?: boolean }) {
  const exact = plan.plannedAt !== null;
  return (
    <Group id="reminder" label="What time?">
      <div className="flex flex-wrap gap-2">
        {PARTS.map(({ value, label }) => (
          <Choice
            key={label}
            selected={!exact && plan.preferredTime === value}
            onClick={() => onChange({ preferredTime: value, plannedAt: null, reminderMinutesBefore: null })}
          >
            {label}
          </Choice>
        ))}
        <Choice selected={exact} onClick={() => !exact && onChange({ plannedAt: "18:00" })}>
          Exact time
        </Choice>
      </div>
      {exact ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            type="time"
            aria-label="Exact time"
            value={plan.plannedAt ?? ""}
            onChange={(e) => e.target.value && onChange({ plannedAt: e.target.value })}
            className="h-10 rounded-full border border-gray-200 bg-white px-4 text-base outline-none transition focus:border-green-500"
          />
          {withReminder && (
            <Select
              ariaLabel="Reminder"
              wide
              value={plan.reminderMinutesBefore === null ? "none" : String(plan.reminderMinutesBefore)}
              onChange={(value) => onChange({ reminderMinutesBefore: value === "none" ? null : Number(value) })}
              options={REMINDERS}
            />
          )}
        </div>
      ) : withReminder && (
        <p className="mt-2 text-sm text-gray-600">Choose an exact time if you'd like a reminder.</p>
      )}
    </Group>
  );
}

export function CueField({ plan, onChange }: FieldsProps) {
  return (
    <Group
      id="cue"
      label="What will you do right before this habit?"
      hint="Optional. Pick something you already do, and let it remind you to start. For example: “After breakfast, I'll read for 20 minutes.”"
    >
      <div className="flex items-center gap-3">
        <span className="shrink-0 text-base text-gray-600">{cuePrefix(plan.cue)}</span>
        <input
          value={plan.cue}
          onChange={(e) => onChange({ cue: e.target.value })}
          placeholder="finish breakfast"
          maxLength={120}
          aria-label="What will you do right before this habit?"
          className={inputClass}
        />
      </div>
      {!plan.cue && <SuggestionTags suggestions={cueSuggestions(plan.preferredTime)} onSelect={(cue) => onChange({ cue })} />}
    </Group>
  );
}

/** Keeps an optional field out of the way until someone wants it, or already filled it in. */
function Optional({ id, label, filled, children }: { id?: string; label: string; filled: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(filled || (id !== undefined && window.location.hash === `#${id}`));
  if (open) return children;
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="block cursor-pointer rounded text-sm font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
    >
      + {label}
    </button>
  );
}

export function OutcomeField({ plan, onChange }: FieldsProps) {
  return (
    <Optional label="Add why it matters to you" filled={plan.description !== ""}>
      <Group label="Why does it matter to you?" hint="Optional. Only you see this.">
        <input
          value={plan.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Pass my exams without the last-minute panic"
          maxLength={300}
          aria-label="Why it matters"
          className={inputClass}
        />
      </Group>
    </Optional>
  );
}

export function PlaceField({ plan, onChange }: FieldsProps) {
  return (
    <Optional id="place" label="Add a place" filled={plan.location !== ""}>
      <Group id="place" label="Where?" hint="Optional.">
        <input
          value={plan.location}
          onChange={(e) => onChange({ location: e.target.value })}
          placeholder="at my desk"
          maxLength={80}
          aria-label="Where?"
          className={inputClass}
        />
        {!plan.location && (
          <SuggestionTags suggestions={PLACE_SUGGESTIONS} onSelect={(location) => onChange({ location })} />
        )}
      </Group>
    </Optional>
  );
}

export function MinimumField({ plan, onChange }: FieldsProps) {
  const suggestions = minimumSuggestions(plan.title, plan.targetMinutes);
  return (
    <Group
      id="minimum"
      label="What's the small version?"
      hint="Optional, for difficult days. It keeps you going and is recorded as the small version, not as a full session."
    >
      <input
        value={plan.minimumAction}
        onChange={(e) => onChange({ minimumAction: e.target.value })}
        placeholder={suggestions[0]}
        maxLength={160}
        aria-label="Small version"
        className={inputClass}
      />
      {!plan.minimumAction && (
        <SuggestionTags suggestions={suggestions} onSelect={(minimumAction) => onChange({ minimumAction })} />
      )}
    </Group>
  );
}

export function BackupField({ plan, onChange }: FieldsProps) {
  return (
    <Optional id="backup" label="Add a plan B for when the time doesn't work out" filled={plan.backupPlan !== ""}>
      <Group id="backup" label="If you can't do it then, what will you do?" hint="Optional. Another time or place usually works well.">
        <div className="flex items-center gap-3">
          <span className="shrink-0 text-base text-gray-600">I'll</span>
          <input
            value={plan.backupPlan}
            onChange={(e) => onChange({ backupPlan: e.target.value })}
            placeholder="do it before bed"
            maxLength={160}
            aria-label="Plan B"
            className={inputClass}
          />
        </div>
      </Group>
    </Optional>
  );
}
