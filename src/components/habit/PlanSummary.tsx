import { describePlan, describeReminder, describeSchedule } from "../../utils/plan";
import type { HabitPlan } from "../../types";

type Props = {
  plan: Pick<HabitPlan, "title" | "targetMinutes" | "scheduledDays" | "preferredTime" | "plannedAt" | "reminderMinutesBefore"> & {
    cue: string | null;
    location: string | null;
    minimumAction: string | null;
    backupPlan: string | null;
  };
};

/** The whole plan read back as plain sentences. */
export default function PlanSummary({ plan }: Props) {
  const reminder = describeReminder(plan);
  return (
    <div className="[overflow-wrap:anywhere]">
      <p className="text-lg font-semibold leading-snug text-gray-900">{describePlan(plan)}</p>
      <p className="mt-1.5 text-sm text-gray-600">{describeSchedule(plan)}{reminder && `. ${reminder}.`}</p>
      {(plan.minimumAction || plan.backupPlan) && (
        <div className="mt-3 space-y-1.5 border-t border-green-200/60 pt-3 text-sm text-gray-700">
          {plan.backupPlan && (
            <p>
              If that doesn't work out, I'll <span className="font-semibold text-gray-900">{plan.backupPlan}</span>
            </p>
          )}
          {plan.minimumAction && (
            <p>
              On a difficult day: <span className="font-semibold text-gray-900">{plan.minimumAction}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
