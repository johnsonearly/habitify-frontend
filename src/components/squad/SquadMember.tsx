import { Link } from "react-router-dom";

import Avatar from "../dashboard/ui/Avatar";
import Pill from "../dashboard/ui/Pill";
import Streak from "../dashboard/ui/Streak";
import type { SquadMember as SquadMemberType } from "../../types/squad";

interface Props {
  member: SquadMemberType;
}

export default function SquadMember({ member }: Props) {
  return (
    <li className="flex items-center gap-3.5 px-4 py-4 sm:px-6">
      <Avatar
        initials={member.initials ?? member.name.slice(0, 2).toUpperCase()}
        size="md"
        highlight={member.isCurrentUser}
      />

      <div className="min-w-0 flex-1">
        <Link to="/profile" className="truncate text-base font-semibold text-gray-900 hover:text-green-700">
          {member.isCurrentUser ? "You" : member.name}
        </Link>
        <div className="mt-0.5">
          <Streak days={member.streak} label />
        </div>
      </div>

      <Pill tone={member.checkedIn ? "green" : "gray"}>{member.checkedIn ? "Checked in" : "Not yet"}</Pill>
    </li>
  );
}
