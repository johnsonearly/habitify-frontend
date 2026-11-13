import OverviewItem from "./OverviewItem";
import EmptyState from "../../dashboard/ui/EmptyState";
import Panel from "../../dashboard/ui/Panel";
import SectionHeading from "../../dashboard/ui/SectionHeading";
import type { SquadOverviewMember } from "../../../types";

interface Props {
  members: SquadOverviewMember[];
  habitName: string;
}

export default function SquadOverview({ members, habitName }: Props) {
  return (
    <section>
      <SectionHeading title="How everyone's doing" meta={habitName} />

      <Panel>
        {members.length > 0 ? (
          <ul className="divide-y divide-gray-100">
            {members.map((member) => (
              <OverviewItem key={member.id} member={member} />
            ))}
          </ul>
        ) : (
          <EmptyState title="Nothing to compare yet" description="Progress shows up once everyone has a few check-ins." />
        )}
      </Panel>
    </section>
  );
}
