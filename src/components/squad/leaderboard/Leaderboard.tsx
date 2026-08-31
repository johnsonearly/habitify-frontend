import LeaderboardRow from "./LeaderboardRow";
import type { LeaderboardMember } from "../../../types";

interface Props {
  members: LeaderboardMember[];
}

export default function Leaderboard({
  members,
}: Props) {
  return (
    <div className="rounded-2xl bg-[#232321] p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">
          Leaderboard
        </h2>

        <span className="text-sm text-gray-500">
          This Week
        </span>
      </div>

      <div className="space-y-3">
        {members.map((member) => (
          <LeaderboardRow
            key={member.id}
            member={member}
          />
        ))}
      </div>
    </div>
  );
}