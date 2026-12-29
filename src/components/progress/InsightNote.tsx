import { Link } from "react-router-dom";

import type { Insight } from "../../types";

/** Keeps what was recorded, what it might mean and what to try visibly separate. */
export default function InsightNote({ insight }: { insight: Insight }) {
  return (
    <div>
      <p className="text-sm font-semibold text-gray-500">
        {insight.kind === "PATTERN" ? "Possibly a pattern" : "What we've seen"}
      </p>
      <p className="mt-1 text-base leading-relaxed text-gray-900 [overflow-wrap:anywhere]">{insight.text}</p>
      {insight.suggestion && (
        <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
          {insight.suggestion}{" "}
          {insight.planField && (
            <Link
              to={`/habits/${insight.habitId}/edit#${insight.planField}`}
              className="font-medium text-gray-900 underline underline-offset-4 hover:text-gray-600"
            >
              Look at the plan
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
