import { Link } from "react-router-dom";

import type { UserProfileDTO } from "../../types";

/** The level and how far into it, small enough to stay in the background. The profile explains it. */
export default function LevelLink({ user }: { user: UserProfileDTO }) {
  return (
    <Link
      to="/profile"
      title={`${user.xpPerLevel - user.xpIntoLevel} XP to level ${user.level + 1}`}
      className="rounded text-sm tabular-nums text-gray-600 pointer-coarse:py-2 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
    >
      Level {user.level} · {user.xp.toLocaleString()} XP
      <span aria-hidden="true" className="mt-1.5 block h-1 overflow-hidden rounded-full bg-gray-200">
        <span
          className="block h-full rounded-full bg-green-600 transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${(user.xpIntoLevel / user.xpPerLevel) * 100}%` }}
        />
      </span>
    </Link>
  );
}
