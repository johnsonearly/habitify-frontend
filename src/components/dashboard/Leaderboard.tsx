import { Trophy } from "lucide-react";

import Avatar from "./ui/Avatar";
import EmptyState from "./ui/EmptyState";
import Panel from "./ui/Panel";
import SectionHeading from "./ui/SectionHeading";
import Streak from "./ui/Streak";
import type { LeaderboardMember } from "../../types/squad";

interface Props {
  members: LeaderboardMember[];
}

export default function Leaderboard({ members }: Props) {
  return (
    <section>
      <SectionHeading title="Squad standings" />

      <Panel>
        {members.length > 0 ? (
          <ol className="divide-y divide-gray-100">
            {members.map((member) => (
              <li
                key={member.id}
                className={`flex items-center gap-3.5 px-4 py-3.5 first:rounded-t-2xl last:rounded-b-2xl sm:px-5 ${
                  member.isCurrentUser ? "bg-green-50/70" : ""
                }`}
              >
                <span
                  className={`w-4 text-center text-sm font-bold tabular-nums ${
                    member.rank === 1 ? "text-green-700" : "text-gray-400"
                  }`}
                >
                  {member.rank}
                </span>
                <Avatar initials={member.initials} highlight={member.isCurrentUser} />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold text-gray-900">
                    {member.name}
                    {member.isCurrentUser && member.name !== "You" && (
                      <span className="ml-2 text-sm font-medium text-green-700">You</span>
                    )}
                  </p>
                  {member.streak !== undefined && <Streak days={member.streak} label />}
                </div>

                <p className="text-base font-bold tabular-nums text-gray-900">
                  {member.points}
                  <span className="ml-1 text-sm font-normal text-gray-500">pts</span>
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState
            icon={Trophy}
            title="Standings start with the first check-in"
            description="Points and streaks will show up here once your squad gets going."
          />
        )}
      </Panel>
    </section>
  );
}
