import { Link } from "react-router-dom";

import Button from "../dashboard/ui/Button";
import { buttonClass } from "../dashboard/ui/buttonStyles";
import type { HabitDTO } from "../../types";

/** Offers the parts of a plan that the first habit deliberately didn't ask for. Once, after a few check-ins. */
export default function EasierNote({ habit, onClose }: { habit: HabitDTO; onClose: () => void }) {
  return (
    <section className="border-y border-gray-200/70 py-4">
      <h2 className="font-semibold text-gray-900">Want to make this habit easier to stick to?</h2>
      <p className="mt-1 text-sm leading-relaxed text-gray-600 [overflow-wrap:anywhere]">
        You've got “{habit.title}” going. Something that reminds you to start, or a small version for busy days, can help it last.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link to={`/habits/${habit.habitId}/edit#easier`} className={buttonClass("secondary", "sm")}>
          Show me
        </Link>
        <Button size="sm" className="border-transparent bg-transparent" onClick={onClose}>
          It's fine as it is
        </Button>
      </div>
    </section>
  );
}
