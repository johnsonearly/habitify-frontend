import type { LeaderboardMember } from "../../../types";
import { Link } from "react-router-dom";

interface Props {
  member: LeaderboardMember;
}

export default function LeaderboardRow({
  member,
}: Props) {
  return (
    <div
      className={`
        flex items-center justify-between
        rounded-xl
        px-4
        py-3
        transition-colors
        ${
          member.isCurrentUser
            ? "bg-emerald-900/30 border border-emerald-500"
            : "bg-neutral-800"
        }
      `}
    >
      <div className="flex items-center gap-4">
        <span className="w-6 text-center font-semibold text-gray-400">
          #{member.rank}
        </span>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-700">
          {member.initials}
        </div>

        
        <div>
          <Link to = "/profile">
          <p className="font-medium text-white">
            {member.name}
          </p></Link>

          <p className="text-sm text-gray-400">
            🔥 {member.streak} day streak
          </p>
        </div>
      </div>

      <div className="text-right">
        <p className="font-semibold text-white">
          {member.points}
        </p>

        <p className="text-xs text-gray-400">
          pts
        </p>
      </div>
    </div>
  );
}