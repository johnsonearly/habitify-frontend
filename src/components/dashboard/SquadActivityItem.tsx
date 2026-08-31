import { BellRing } from "lucide-react";

interface Props {
  initials: string;
  name: string;
  action: string;
  time: string;
  needsNudge?: boolean;
  isCurrentUser?: boolean;
}

export default function SquadActivityItem({
  initials,
  name,
  action,
  time,
  needsNudge,
  isCurrentUser,
}: Props) {
  return (
    <article className="flex items-start justify-between gap-4 border-b border-gray-100 py-5 last:border-none">
      {/* Left */}
      <div className="flex min-w-0 flex-1 gap-4">
        {/* Avatar */}
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-50 text-sm font-semibold text-green-700 ring-1 ring-green-100">
          {initials}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="truncate font-semibold text-gray-900">
              {isCurrentUser ? "You" : name}
            </h4>

            {isCurrentUser && (
              <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                You
              </span>
            )}
          </div>

          <p className="mt-1 text-sm leading-6 text-gray-600">
            {action}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            {time}
          </p>
        </div>
      </div>

      {/* Action */}
      {needsNudge && (
        <button className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-green-200 bg-white px-3 py-2 text-sm font-medium text-green-700 transition hover:border-green-600 hover:bg-green-50">
          <BellRing size={16} />
          Nudge
        </button>
      )}
    </article>
  );
}