import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { UserPlus, Users } from "lucide-react";

import HabitSelector from "../habit/HabitSelector";
import EmptyState from "../dashboard/ui/EmptyState";
import Panel from "../dashboard/ui/Panel";
import { buttonClass } from "../dashboard/ui/buttonStyles";
import InviteCode from "./InviteCode";
import NudgeButton from "./NudgeButton";
import SquadMember from "./SquadMember";
import type { HabitSquad } from "../../types";

interface Props {
  squads: HabitSquad[];
}

const statusLine = (checkedIn: number, total: number) => {
  if (checkedIn === total) return "Everyone's checked in today.";
  if (checkedIn === 0) return "No one's checked in yet. Be the first.";
  return `${checkedIn} of ${total} checked in today.`;
};

export default function SquadCard({ squads }: Props) {
  // Default to the first squad until the user picks one (works when data arrives after first render).
  const [chosenHabit, setSelectedHabit] = useState<string | undefined>();
  const selectedHabit = chosenHabit ?? squads?.[0]?.habitName;

  const squad = useMemo(() => {
    if (!selectedHabit || !squads) return null;
    return squads.find((s) => s.habitName === selectedHabit) || null;
  }, [selectedHabit, squads]);

  if (!squad) {
    return (
      <Panel>
        <EmptyState
          icon={Users}
          title="Your squad is waiting"
          description="Tell us your goal and we'll match you with people working towards something similar."
          action={
            <Link to="/create-habit" className={buttonClass("primary")}>
              Find my squad
            </Link>
          }
        />
      </Panel>
    );
  }

  const checkedIn = squad.members.filter((m) => m.checkedIn).length;
  const memberToNudge = squad.members.find((m) => !m.checkedIn && !m.isCurrentUser);

  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-gray-100 px-4 py-5 sm:px-6">
        <div>
          <HabitSelector
            habits={squads.flatMap((s) => (s.habitName ? [s.habitName] : []))}
            selected={selectedHabit ?? ""}
            onChange={setSelectedHabit}
          />
          {squad.members.length > 0 && (
            <p className="text-sm text-gray-600">{statusLine(checkedIn, squad.members.length)}</p>
          )}
        </div>

        <InviteCode code={squad.inviteCode} />
      </div>

      {squad.members.length > 0 ? (
        <ul className="divide-y divide-gray-100">
          {squad.members.map((member) => (
            <SquadMember key={member.id} member={member} />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={UserPlus}
          title="It's just you for now"
          description="Share the invite code above and bring someone along. It's easier with company."
        />
      )}

      {memberToNudge && (
        <div className="flex flex-col gap-3 rounded-b-2xl border-t border-gray-100 bg-green-50/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-gray-600">
            <span className="font-semibold text-gray-900">{memberToNudge.name}</span> hasn't checked in yet. A quick
            nudge can help.
          </p>
          <NudgeButton memberName={memberToNudge.name} onClick={() => {}} />
        </div>
      )}
    </Panel>
  );
}
