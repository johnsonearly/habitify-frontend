import Avatar from "../dashboard/ui/Avatar";
import Panel from "../dashboard/ui/Panel";
import ProgressBar from "../dashboard/ui/ProgressBar";
import { formatMonth } from "../../utils/date";
import type { UserProfileDTO } from "../../types";

export default function ProfileHeader({ user }: { user: UserProfileDTO }) {
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Panel className="p-5 sm:p-7">
      <div className="flex items-center gap-4 sm:gap-5">
        <Avatar initials={initials} size="lg" highlight />

        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 [overflow-wrap:anywhere]">{user.name}</h1>
          {user.memberSince && (
            <p className="mt-1 text-sm text-gray-600">Member since {formatMonth(user.memberSince)}</p>
          )}
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-2.5 flex items-baseline justify-between gap-4 text-sm text-gray-600">
          <span>
            <span className="font-semibold text-gray-900">Level {user.level}</span>
            {user.levelName && ` · ${user.levelName}`}
          </span>
          <span>
            {user.xpPerLevel - user.xpIntoLevel} XP to level {user.level + 1}
          </span>
        </div>
        <ProgressBar value={user.xpIntoLevel} max={user.xpPerLevel} label="Progress to the next level" className="h-2" />
        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          You have {user.xp.toLocaleString()} XP. You earn {user.xpPerSession} for each full session and {user.xpPerSmallVersion} for a small version, and quests in an event add to that. Every{" "}
          {user.xpPerLevel} XP is a new level. Missing a day never takes XP away.
        </p>
      </div>
    </Panel>
  );
}
