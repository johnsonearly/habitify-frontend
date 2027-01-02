import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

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
} from "../../components/createhabit/PlanFields";
import Button from "../../components/dashboard/ui/Button";
import LoadError from "../../components/dashboard/ui/LoadError";
import PageHeader from "../../components/dashboard/ui/PageHeader";
import Panel from "../../components/dashboard/ui/Panel";
import { buttonClass } from "../../components/dashboard/ui/buttonStyles";
import { useHabitProgress } from "../../hooks/useHabitProgress";
import { useUpdateHabit } from "../../hooks/useSaveHabit";
import { planFromHabit, tidyPlan } from "../../utils/plan";
import type { HabitDTO, HabitPlan } from "../../types";

export default function EditHabitPage() {
  const { habitId = "" } = useParams();
  const { progress, isLoading, error, refetch } = useHabitProgress(habitId);

  if (isLoading) return <p className="text-base text-gray-600">Getting your plan...</p>;
  if (error || !progress) {
    return <Panel>{error && <LoadError title="We couldn't load this habit" error={error} onRetry={refetch} />}</Panel>;
  }
  return <EditForm habit={progress.habit} />;
}

function EditForm({ habit }: { habit: HabitDTO }) {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const { update, isSaving, error } = useUpdateHabit(habit.habitId);
  const [plan, setPlan] = useState<HabitPlan>(() => planFromHabit(habit));
  const change = (changes: Partial<HabitPlan>) => setPlan((current) => ({ ...current, ...changes }));
  const detailPath = `/habits/${habit.habitId}`;

  // The recovery card links straight to the part worth changing.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [hash]);

  const canSave = plan.title.trim() !== "" && plan.scheduledDays.length > 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSave || isSaving) return;
    try {
      await update(tidyPlan(plan));
    } catch {
      return; // shown below through `error`
    }
    toast.success("Plan updated.");
    navigate(detailPath);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-8">
      <PageHeader title="Adjust your plan" subtitle="Changes start today. Your past progress stays as it was." />

      <Panel className="space-y-8 p-5 sm:p-7">
        <ActionField plan={plan} onChange={change} />
        {!habit.milestoneTarget && <DurationField plan={plan} onChange={change} />}
        <DaysField plan={plan} onChange={change} />
        <TimeField plan={plan} onChange={change} />

        <div className="border-t border-gray-100 pt-8">
          <h2 id="easier" className="scroll-mt-8 text-lg font-bold tracking-tight text-gray-900">
            Make this habit easier to stick to
          </h2>
          <p className="mt-1 text-sm text-gray-600">All optional. One of these is often enough.</p>
        </div>
        <CueField plan={plan} onChange={change} />
        <MinimumField plan={plan} onChange={change} />
        <BackupField plan={plan} onChange={change} />
        <PlaceField plan={plan} onChange={change} />
        <OutcomeField plan={plan} onChange={change} />

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error.message}
          </p>
        )}

        <div className="flex items-center justify-end gap-3">
          <Link to={detailPath} className={buttonClass("secondary")}>
            Cancel
          </Link>
          <Button type="submit" variant="primary" disabled={!canSave || isSaving}>
            {isSaving ? "Saving..." : "Save plan"}
          </Button>
        </div>
      </Panel>
    </form>
  );
}
