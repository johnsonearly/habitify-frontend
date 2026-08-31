import ProgressBar from "./ProgressBar";
import type { SquadOverviewMember } from "../../../types";

interface Props {
  member: SquadOverviewMember;
}

export default function OverviewItem({
  member,
}: Props) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <p
          className={`font-medium ${
            member.isCurrentUser
              ? "text-emerald-400"
              : "text-black"
          }`}
        >
          {member.name}
        </p>

        <span className="text-sm text-gray-400">
          Day {member.currentDay}
        </span>
      </div>

      <ProgressBar
        value={member.currentDay}
        max={member.totalDays}
      />
    </div>
  );
}