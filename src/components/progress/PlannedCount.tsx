import ProgressBar from "../dashboard/ui/ProgressBar";
import type { ProgressCount } from "../../types";

interface Props {
  count: ProgressCount;
  /** Shown when nothing was planned in the period yet. */
  empty: string;
}

/** "4 of 5 planned", as text first and a bar second. */
export default function PlannedCount({ count, empty }: Props) {
  if (count.planned === 0) return <p className="text-sm text-gray-600">{empty}</p>;
  return (
    <div>
      <p className="text-gray-600">
        <span className="text-2xl font-extrabold tabular-nums tracking-tight text-gray-900">{count.completed}</span> of{" "}
        {count.planned} planned
        <span className="ml-2 text-sm">({Math.round((count.completed / count.planned) * 100)}%)</span>
      </p>
      <ProgressBar value={count.completed} max={count.planned} className="mt-3 h-2" />
      {count.minimum > 0 && (
        <p className="mt-3 text-sm text-gray-700">
          Plus {count.minimum} small {count.minimum === 1 ? "version" : "versions"} on difficult days.
        </p>
      )}
      <details className="group mt-3 text-sm text-gray-600">
        <summary className="w-fit cursor-pointer rounded font-medium text-gray-500 underline-offset-4 hover:text-gray-900 hover:underline">
          What does this count?
        </summary>
        <p className="mt-1.5 leading-relaxed">
          Full sessions out of the ones you planned. Rest days, breaks and sessions you moved don't count against you, and
          today only counts once you've recorded something.
        </p>
      </details>
    </div>
  );
}
