import { Check, X } from "lucide-react";
import type { SquadMember } from "../../types/squad";
import { Link } from "react-router-dom";

interface Props {
  member: SquadMember;
}

export default function SquadMember({ member }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 min-w-[90px]">
      <div
        className={`
        h-12
        w-12
        rounded-full
        flex
        items-center
        justify-center
        font-semibold
        ${
          member.isCurrentUser
            ? "bg-blue-100 text-blue-700"
            : "bg-emerald-100 text-emerald-700"
        }
      `}
      >
        {member.initials}
      </div>

      <div className="text-center">
        <Link to = "/profile">
        <p className="font-semibold">
          {member.isCurrentUser ? "You" : member.name}
        </p></Link>

        {member.checkedIn ? (
          <p className="text-emerald-500 text-sm flex items-center justify-center gap-1">
            <Check size={14} />
            checked in
          </p>
        ) : (
          <p className="text-red-500 text-sm flex items-center justify-center gap-1">
            <X size={14} />
            not yet
          </p>
        )}

        <p className="text-gray-400 text-sm">
          {member.streak}d streak
        </p>
      </div>
    </div>
  );
}