import OverviewItem from "./OverviewItem";
import type { SquadOverviewMember } from "../../../types";

interface Props {
  members: SquadOverviewMember[];
  habitName: string;
}

export default function SquadOverview({
  members,
  habitName,
}: Props) {
  return (
    <div className="rounded-2xl p-6">
      <h3 className="text-sm uppercase tracking-wider text-gray-400 font-semibold">
        Squad Habits Overview
      </h3>

      <p className="text-gray-400 mt-2 mb-6">
        All members —{" "}
        <span className="text-black">
          {habitName}
        </span>
      </p>

      <div className="space-y-5">
        {members.map((member) => (
          <OverviewItem
            key={member.id}
            member={member}
          />
        ))}
      </div>
    </div>
  );
}