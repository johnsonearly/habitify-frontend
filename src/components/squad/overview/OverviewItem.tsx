import ProgressBar from "../../dashboard/ui/ProgressBar";
import type { SquadOverviewMember } from "../../../types";

interface Props {
  member: SquadOverviewMember;
}

export default function OverviewItem({ member }: Props) {
  return (
    <li className="px-4 py-4 sm:px-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className={`text-base font-semibold ${member.isCurrentUser ? "text-green-700" : "text-gray-900"}`}>
          {member.name}
        </p>
        <span className="text-sm text-gray-600">
          Day {member.currentDay} of {member.totalDays}
        </span>
      </div>

      <ProgressBar value={member.currentDay} max={member.totalDays} className="mt-3" />
    </li>
  );
}
