import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";

import Button from "../dashboard/ui/Button";
import Select from "../dashboard/ui/Select";
import PlanSummary from "../habit/PlanSummary";
import {
  ActionField,
  BackupField,
  CueField,
  DaysField,
  DurationField,
  MinimumField,
  OutcomeField,
  PlaceField,
  TimeField,
} from "./PlanFields";
import SharingOptions from "../squad/SharingOptions";
import { CATEGORY_OPTIONS, guessCategory } from "./suggestions";
import { EMPTY_PLAN, tidyPlan } from "../../utils/plan";
import { readStarterHabit } from "../../utils/starterHabit";
import type { ApiError } from "../../api/errors";
import type { HabitDraft } from "../../utils/habitDraft";
import type { HabitCategory, HabitPlan } from "../../types";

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

const STEPS = ["What", "When", "Your plan"];

/** Three short steps: the action, when it fits, then the plan read back with a few optional extras. */
export default function CreateHabitFlow({ initial, onChange, onSave, isSaving, error, onClearError, activeHabits }: Props) {
  const [step, setStep] = useState(initial?.step ?? 0);
  const [plan, setPlan] = useState<HabitPlan>(() => initial?.plan ?? { ...EMPTY_PLAN, title: readStarterHabit() });
  const [withStages, setWithStages] = useState(initial?.withStages ?? false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const change = (changes: Partial<HabitPlan>) => setPlan((current) => ({ ...current, ...changes }));

  useEffect(() => onChange({ plan, withStages, step }), [onChange, plan, withStages, step]);

  // Bring keyboard and screen reader users along when the step changes.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, [step]);

  const canContinue = step === 0 ? plan.title.trim() !== "" : plan.scheduledDays.length > 0;
  const category = plan.category ?? guessCategory(plan.title);

  const goTo = (next: number) => {
    onClearError();
    setPlan(tidyPlan);
    setStep(next);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canContinue || isSaving) return;
    if (step < STEPS.length - 1) goTo(step + 1);
    else onSave({ plan: { ...tidyPlan(plan), category }, withStages, step });
  };

  return (
    <form onSubmit={handleSubmit}>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-extrabold tracking-tight text-gray-900 outline-none sm:text-3xl"
      >
        {["What would you like to do more of?", "When does it fit into your day?", "Here's your plan"][step]}
      </h1>
      <p className="mb-6 mt-2 text-sm text-gray-600">
        Step {step + 1} of {STEPS.length}
      </p>

      <div className="space-y-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        {step === 0 && (
          <>
            <ActionField plan={plan} onChange={change} label="Pick one thing" />
            <DurationField plan={plan} onChange={change} />
            <OutcomeField plan={plan} onChange={change} />
            {activeHabits >= PLENTY && (
              <p className="border-t border-gray-100 pt-5 text-sm leading-relaxed text-gray-600">
                You already have {activeHabits} habits going. You can add this one, though giving those a few more weeks
                first can make it easier to keep them all up.
              </p>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <DaysField plan={plan} onChange={change} />
            <TimeField plan={plan} onChange={change} />
            <CueField plan={plan} onChange={change} />
            <PlaceField plan={plan} onChange={change} />
          </>
        )}

        {step === 2 && (
          <>
            <div className="rounded-2xl bg-gray-50 p-5">
              <PlanSummary plan={plan} />
            </div>

            <MinimumField plan={plan} onChange={change} />
            <BackupField plan={plan} onChange={change} />

            <fieldset>
              <legend className="font-semibold text-gray-900">Who can see it?</legend>
              <div className="mt-3 space-y-3">
                <Option
                  type="radio"
                  checked={!plan.joinSquad}
                  onChange={() => change({ joinSquad: false })}
                  title="Just me"
                  description="Nobody else sees this habit. You can invite people later."
                />
                <Option
                  type="radio"
                  checked={plan.joinSquad}
                  onChange={() => change({ joinSquad: true })}
                  title="Match me with a small squad"
                  description="Up to three others with similar goals. They see your name, plus whatever you tick below. You can change that or leave any time."
                />
              </div>
              {plan.joinSquad && (
                <div className="mt-5">
                  <SharingOptions sharing={plan.sharing} onChange={(sharing) => change({ sharing })} />
                </div>
              )}
              {plan.joinSquad && (
                <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-gray-600">
                  Match me on
                  <Select
                    ariaLabel="Squad topic"
                    value={category}
                    onChange={(value) => change({ category: value as HabitCategory })}
                    options={CATEGORY_OPTIONS}
                  />
                </div>
              )}
            </fieldset>

            <Option
              type="checkbox"
              checked={withStages}
              onChange={() => setWithStages((on) => !on)}
              title="Start smaller and build up"
              description="We'll draft four stages that lead up to your plan. It takes a little longer to set up."
            />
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
          <Button type="submit" variant="primary" disabled={!canContinue || isSaving}>
            {step < STEPS.length - 1
              ? "Continue"
              : isSaving
                ? withStages
                  ? "Drafting your stages..."
                  : "Saving..."
                : "Start this habit"}
          </Button>
        </div>
      </div>
    </form>
  );
}

interface OptionProps {
  type: "radio" | "checkbox";
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
}

function Option({ type, checked, onChange, title, description }: OptionProps) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-green-600 ${
        checked ? "border-green-600 bg-green-50/50" : "border-gray-200 hover:border-gray-300"
      }`}
    >
      <input
        type={type}
        name={type === "radio" ? "sharing" : undefined}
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
