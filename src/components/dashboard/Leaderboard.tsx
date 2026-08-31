import { Flame } from "lucide-react";
import type { LeaderboardMember } from "../../types/squad";

interface Props {
  members: LeaderboardMember[];
}

const getRank = (rank: number) => {
  switch (rank) {
    case 1:
      return "🥇";
    case 2:
      return "🥈";
    case 3:
      return "🥉";
    default:
      return `#${rank}`;
  }
};

export default function Leaderboard({
  members,
}: Props) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
      <h2 className="mb-6 text-lg font-semibold text-gray-900">
        Squad Leaderboard
      </h2>

      <div className="space-y-3">
        {members.map((member) => (
          <div
            key={member.id}
            className={`flex items-center justify-between rounded-xl p-3 transition-all duration-200 hover:bg-gray-50 ${
              member.isCurrentUser
                ? "border border-emerald-200 bg-emerald-50"
                : ""
            }`}
          >
            {/* Left */}
            <div className="flex items-center gap-4">
              {/* Rank */}
              <span className="w-8 text-center text-lg font-semibold">
                {getRank(member.rank)}
              </span>

              {/* Avatar */}
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-700">
                {member.initials}
              </div>

              {/* Name */}
              <div>
                <p className="font-medium text-gray-900">
                  {member.name}
                  {member.isCurrentUser && (
                    <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      You
                    </span>
                  )}
                </p>

                <div className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                  <Flame size={14} className="text-orange-500" />
                  {member.streak} day streak
                </div>
              </div>
            </div>

            {/* Points */}
            <div className="rounded-full bg-indigo-50 px-4 py-2">
              <p className="text-right text-sm font-bold text-indigo-700">
                {member.points} pts
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}