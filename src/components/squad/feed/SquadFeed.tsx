import SquadActivityItem from "./SquadActivityItem";
import { cheerSession } from "../../../api/services/squads.service";
import { useSquadActions } from "../../../hooks/useSquads";
import type { SquadActivity } from "../../../types";

/** Sessions completed in the last week, from members who share theirs. */
export default function SquadFeed({ squadId, activities }: { squadId: string; activities: SquadActivity[] }) {
  const { run, isPending } = useSquadActions();
  return (
    <ul className="divide-y divide-gray-200/70">
      {activities.map((activity) => (
        <SquadActivityItem
          key={activity.id}
          activity={activity}
          disabled={isPending}
          onCheer={(cheer) => void run(() => cheerSession(squadId, activity.id, cheer))}
        />
      ))}
    </ul>
  );
}
