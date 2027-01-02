import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";

import Button from "../dashboard/ui/Button";
import Select from "../dashboard/ui/Select";
import PlanSummary from "../habit/PlanSummary";
import { ActionField, FrequencyField, TimeField } from "./PlanFields";
import SharingOptions from "../squad/SharingOptions";
import { CATEGORY_OPTIONS, FOCUSES, guessCategory } from "./suggestions";
import { EMPTY_PLAN, tidyPlan } from "../../utils/plan";
import { readStarterHabit } from "../../utils/starterHabit";
import type { ApiError } from "../../api/errors";
import type { HabitDraft } from "../../utils/habitDraft";
import type { HabitCategory, HabitFocus, HabitPlan } from "../../types";

interface Props {
  /** Answers to carry on from. */
  initial: HabitDraft | null;
  /** Called with everything filled in so far. */
  onChange: (draft: HabitDraft) => void;
  onSave: (draft: HabitDraft) => void;
  isSaving: boolean;
  error: ApiError | null;
  onClearError: () => void;
  /** How many habits the user already has going. */
  activeHabits: number;
}

/** From here on we suggest finishing what's started first. It's only a suggestion. */
const PLENTY = 3;

const TITLES = [
  "What would you like to get better at?",
  "What's one thing you'd like to start doing?",
  "When would you like to do it?",
];
const LAST = TITLES.length - 1;

/** Three quick questions. Everything else about a plan waits in "Adjust plan", for when someone has started. */
export default function CreateHabitFlow({ initial, onChange, onSave, isSaving, error, onClearError, activeHabits }: Props) {
  // Whoever picked a habit already, or has some, doesn't need help finding one.
  const [step, setStep] = useState(() => initial?.step ?? (readStarterHabit() || activeHabits > 0 ? 1 : 0));
  const [plan, setPlan] = useState<HabitPlan>(() => initial?.plan ?? { ...EMPTY_PLAN, title: readStarterHabit() });
  const [focus, setFocus] = useState<HabitFocus | null>(initial?.focus ?? null);
  const [withStages, setWithStages] = useState(initial?.withStages ?? false);
  const [showMore] = useState(plan.joinSquad || withStages);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const change = (changes: Partial<HabitPlan>) => setPlan((current) => ({ ...current, ...changes }));

  useEffect(() => onChange({ plan, withStages, focus, step }), [onChange, plan, withStages, focus, step]);

  // Bring keyboard and screen reader users along when the step changes.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, [step]);

  const canContinue = [true, plan.title.trim() !== "", plan.scheduledDays.length > 0][step];
  const category = plan.category ?? guessCategory(plan.title, focus);

  const goTo = (next: number) => {
    onClearError();
    setPlan(tidyPlan);
    setStep(next);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canContinue || isSaving) return;
    if (step < LAST) goTo(step + 1);
    else onSave({ plan: { ...tidyPlan(plan), category }, withStages, focus, step });
  };

  return (
    <form onSubmit={handleSubmit}>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-extrabold tracking-tight text-gray-900 outline-none sm:text-3xl"
      >
        {TITLES[step]}
      </h1>
      <p className="mb-6 mt-2 text-sm text-gray-600">
        {step + 1} of {TITLES.length}
      </p>

      <div className="space-y-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        {step === 0 && (
          <div role="group" aria-label={TITLES[0]} className="grid grid-cols-2 gap-3">
            {FOCUSES.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={focus === id}
                onClick={() => {
                  setFocus(id);
                  goTo(1);
                }}
                className={`min-h-14 cursor-pointer rounded-2xl border px-4 py-3 text-left font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 ${
                  focus === id ? "border-green-600 bg-green-50/50 text-gray-900" : "border-gray-200 text-gray-900 hover:border-green-600"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <>
            <ActionField plan={plan} onChange={change} label="Pick one thing" focus={focus} />
            {activeHabits >= PLENTY && (
              <p className="border-t border-gray-100 pt-5 text-sm leading-relaxed text-gray-600">
                You already have {activeHabits} habits going. You can add this one, though giving those a few more weeks
                first can make it easier to keep them all up.
              </p>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <FrequencyField plan={plan} onChange={change} />
            <TimeField plan={plan} onChange={change} withReminder={false} />

            <div className="rounded-2xl bg-gray-50 p-5">
              <PlanSummary plan={plan} />
            </div>

            <details open={showMore}>
              <summary className="w-fit cursor-pointer rounded text-sm font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 pointer-coarse:py-2">
                More options
              </summary>
              <div className="mt-4 space-y-3">
                <Option
                  checked={plan.joinSquad}
                  onChange={() => change({ joinSquad: !plan.joinSquad })}
                  title="Match me with a small squad"
                  description="Up to three others with similar goals. They see your name, plus whatever you tick below. You can change that or leave any time. Without this, only you see the habit."
                />
                {plan.joinSquad && (
                  <div className="space-y-5 py-2">
                    <SharingOptions sharing={plan.sharing} onChange={(sharing) => change({ sharing })} />
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                      Match me on
                      <Select
                        ariaLabel="Squad topic"
                        value={category}
                        onChange={(value) => change({ category: value as HabitCategory })}
                        options={CATEGORY_OPTIONS}
                      />
                    </div>
                  </div>
                )}
                <Option
                  checked={withStages}
                  onChange={() => setWithStages((on) => !on)}
                  title="Start smaller and build up"
                  description="We'll draft four stages that lead up to your plan. It takes a little longer to set up."
                />
              </div>
            </details>
          </>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {withStages && error.kind === "server" ? (
              "We couldn't draft your stages just now. Try again, or untick “Start smaller and build up” and save the plan as it is."
            ) : (
              error.message
            )}
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          {step > 0 ? (
            <Button onClick={() => goTo(step - 1)} disabled={isSaving}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>
          ) : (
            <span />
          )}
          <Button
            type="submit"
            variant={step === 0 && !focus ? "secondary" : "primary"}
            className={step === 0 && !focus ? "border-transparent" : ""}
            disabled={!canContinue || isSaving}
          >
            {step === 0 && !focus
              ? "Skip"
              : step < LAST
                ? "Continue"
                : isSaving
                  ? withStages
                    ? "Drafting your stages..."
                    : "Saving..."
                  : "Start this habit"}
          </Button>
        </div>
      </div>
      {step === LAST && (
        <p className="mt-4 text-sm leading-relaxed text-gray-600">
          That's all you need to start. Reminders and other helpful extras are in “Adjust plan” whenever you want them.
        </p>
      )}
    </form>
  );
}

interface OptionProps {
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
}

function Option({ checked, onChange, title, description }: OptionProps) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-green-600 ${
        checked ? "border-green-600 bg-green-50/50" : "border-gray-200 hover:border-gray-300"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="mt-1 h-4 w-4 shrink-0 accent-green-600 outline-none"
      />
      <span>
        <span className="block font-medium text-gray-900">{title}</span>
        <span className="mt-0.5 block text-sm leading-relaxed text-gray-600">{description}</span>
      </span>
    </label>
  );
}
