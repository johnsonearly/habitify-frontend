import Panel from "../dashboard/ui/Panel";
import SectionHeading from "../dashboard/ui/SectionHeading";
import PlannedCount from "./PlannedCount";
import type { DashboardStats, ProgressCount } from "../../types";

const rate = ({ completed, planned }: ProgressCount) => completed / planned;

/** Compares with the week before, without calling a quieter week a failure. */
const comparison = (now: ProgressCount, before: ProgressCount): string | null => {
  if (now.planned === 0 || before.planned === 0) return null;
  const difference = rate(now) - rate(before);
  if (Math.abs(difference) < 0.05) return "About the same as the week before.";
  const previous = `${before.completed} of ${before.planned}`;
  return difference > 0 ? `Up from ${previous} the week before.` : `The week before was ${previous}.`;
};

export default function RecentProgress({ stats }: { stats: DashboardStats }) {
  const note = comparison(stats.last7Days, stats.previous7Days);
  return (
    <section data-tour="progress">
      <SectionHeading title="Last 7 days" />
      <Panel className="p-5 sm:p-6">
        <PlannedCount count={stats.last7Days} empty="Your first check-in will show up here." />
        {note && <p className="mt-3 text-sm text-gray-600">{note}</p>}
      </Panel>
    </section>
  );
}
