import { useState } from "react";

import Panel from "../dashboard/ui/Panel";
import Button from "../dashboard/ui/Button";
import InviteCode from "./InviteCode";
import SquadMember from "./SquadMember";
import SharingOptions from "./SharingOptions";
import SquadGoal from "./SquadGoal";
import { leaveSquad, renewInviteCode, setSquadSharing } from "../../api/services/squads.service";
import { useSquadActions } from "../../hooks/useSquads";
import type { Squad } from "../../types";

const statusLine = (squad: Squad) => {
  const sharing = squad.members.filter((member) => member.sharing);
  if (squad.members.length === 1) return "It's just you for now.";
  if (sharing.length === 0) return "Nobody is sharing check-ins at the moment.";
  const checkedIn = sharing.filter((member) => member.checkedInToday).length;
  return checkedIn === 0 ? "No check-ins yet today." : `${checkedIn} of ${sharing.length} checked in today.`;
};

const quietButton =
  "cursor-pointer text-sm font-medium text-gray-500 underline-offset-4 hover:text-gray-900 hover:underline disabled:opacity-50";

export default function SquadCard({ squad }: { squad: Squad }) {
  const { run, isPending } = useSquadActions();
  const [confirming, setConfirming] = useState(false);

  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-gray-100 px-4 py-5 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-lg font-bold tracking-tight text-gray-900 [overflow-wrap:anywhere]">{squad.name}</h2>
          <p className="text-sm text-gray-600">{statusLine(squad)}</p>
        </div>
        {squad.inviteCode && !squad.full && <InviteCode code={squad.inviteCode} />}
      </div>

      <SquadGoal squad={squad} />

      <ul className="divide-y divide-gray-100">
        {squad.members.map((member) => (
          <SquadMember key={member.id} squadId={squad.id} member={member} canRemove={squad.owner} />
        ))}
      </ul>

      <div className="space-y-5 border-t border-gray-100 px-4 py-5 sm:px-6">
        <SharingOptions
          sharing={squad.sharing}
          disabled={isPending}
          onChange={(sharing) => void run(() => setSquadSharing(squad.id, sharing), "Updated what this squad can see.")}
        />

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {confirming ? (
            <>
              <Button size="sm" disabled={isPending} onClick={() => run(() => leaveSquad(squad.id), "You've left. Your habit is still yours.")}>
                Leave squad
              </Button>
              <Button size="sm" className="border-transparent" onClick={() => setConfirming(false)}>
                Stay
              </Button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => setConfirming(true)} className={quietButton}>
                Leave squad
              </button>
              {squad.owner && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => run(() => renewInviteCode(squad.id), "New code ready. The old link no longer works.")}
                  className={quietButton}
                >
                  Replace the invite link
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </Panel>
  );
}
