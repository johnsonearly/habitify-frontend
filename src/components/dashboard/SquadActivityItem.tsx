import Avatar from "./ui/Avatar";
import Button from "./ui/Button";

interface Props {
  initials: string;
  name: string;
  action: string;
  time: string;
  detail?: string;
  needsNudge?: boolean;
  isCurrentUser?: boolean;
}

/** A feed line that reads like a message from a friend: who, what they did, when. */
export default function SquadActivityItem({ initials, name, action, time, detail, needsNudge, isCurrentUser }: Props) {
  return (
    <li className="flex items-start gap-3.5 py-4">
      <Avatar initials={initials} highlight={isCurrentUser} />

      <div className="min-w-0 flex-1">
        <p className="text-base leading-snug text-gray-600">
          <span className="font-semibold text-gray-900">{isCurrentUser ? "You" : name}</span> {action}
        </p>
        {detail && <p className="mt-0.5 text-sm font-medium text-green-700">{detail}</p>}
        <p className="mt-1 text-sm text-gray-500">{time}</p>
      </div>

      {needsNudge && (
        <Button size="sm" className="mt-0.5">
          Nudge
        </Button>
      )}
    </li>
  );
}
