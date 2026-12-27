import Avatar from "../dashboard/ui/Avatar";
import Pill from "../dashboard/ui/Pill";
import Panel from "../dashboard/ui/Panel";
import ProgressBar from "../dashboard/ui/ProgressBar";
import { formatMonth } from "../../utils/date";
import type { UserProfileDTO } from "../../types";

/** Same rule as the backend (UserServiceImpl): a level every 300 points. */
const POINTS_PER_LEVEL = 300;

export default function ProfileHeader({ user }: { user: UserProfileDTO }) {
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const nextLevelAt = (user.level + 1) * POINTS_PER_LEVEL;

  return (
    <Panel className="p-5 sm:p-7">
      <div className="flex items-start gap-4 sm:gap-5">
        <Avatar initials={initials} size="lg" highlight />

        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">{user.name}</h1>
          {user.memberSince && (
            <p className="mt-1 text-sm text-gray-600">Member since {formatMonth(user.memberSince)}</p>
          )}
          <div className="mt-3">
            <Pill>Level {user.level}</Pill>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-2.5 flex items-baseline justify-between text-sm text-gray-600">
          <span className="font-medium text-gray-900">{user.totalPoints.toLocaleString()} points</span>
          <span>
            {nextLevelAt - user.totalPoints} to level {user.level + 1}
          </span>
        </div>
        <ProgressBar
          value={user.totalPoints - user.level * POINTS_PER_LEVEL}
          max={POINTS_PER_LEVEL}
          className="h-2"
        />
      </div>
    </Panel>
  );
}
