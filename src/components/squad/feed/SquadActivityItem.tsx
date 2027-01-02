import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award } from "lucide-react";

import Avatar from "../../dashboard/ui/Avatar";
import Button from "../../dashboard/ui/Button";
import { formatDay } from "../../../utils/date";
import type { Cheer, SquadActivity } from "../../../types";

interface Props {
  activity: SquadActivity;
  onCheer: (cheer: Cheer | null) => void;
  disabled: boolean;
}

const EMOJI: Record<Cheer, string> = { PROUD: "💪", KEEP_GOING: "❤️", ME_TOO: "🙌", LETS_GO: "🔥" };

/** Ready-made on purpose: kind by default, and nothing to moderate. */
const CHEERS: Record<Cheer, string> = {
  PROUD: "Proud of you",
  KEEP_GOING: "Keep going",
  ME_TOO: "I'm doing this too",
  LETS_GO: "Let's go",
};

const describe = ({ milestone, habitTitle }: SquadActivity) => {
  if (milestone) return habitTitle ? `reached ${milestone} sessions of ${habitTitle}` : `reached ${milestone} sessions`;
  return habitTitle ? `checked in: ${habitTitle}` : "completed a session";
};

/** A feed line that reads like a message from a friend: who, what they did, when. */
export default function SquadActivityItem({ activity, onCheer, disabled }: Props) {
  const [choosing, setChoosing] = useState(false);
  const mine = activity.cheers.find((cheer) => cheer.currentUser);

  const choose = (cheer: Cheer | null) => {
    setChoosing(false);
    onCheer(cheer);
  };

  return (
    <li className="flex items-start gap-3.5 py-4">
      <Avatar initials={activity.initials} highlight={activity.currentUser} />

      <div className="min-w-0 flex-1">
        <p className="text-base leading-snug text-gray-600 [overflow-wrap:anywhere]">
          <span className="font-semibold text-gray-900">{activity.currentUser ? "You" : activity.memberName}</span>{" "}
          {describe(activity)}
          {activity.milestone && <Award className="ml-1.5 inline h-5 w-5 align-text-bottom text-green-600" aria-hidden="true" />}
        </p>
        <p className="mt-1 text-sm text-gray-500 first-letter:uppercase">{formatDay(activity.date)}</p>

        {activity.cheers.length > 0 && (
          <ul className="mt-2 space-y-1 text-sm text-gray-700">
            <AnimatePresence initial={false}>
              {activity.cheers.map((cheer) => (
                <motion.li
                  key={cheer.name + cheer.cheer}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="origin-left"
                >
                  <span className="font-medium text-gray-900">{cheer.currentUser ? "You" : cheer.name}:</span>{" "}
                  {CHEERS[cheer.cheer]} <span aria-hidden="true">{EMOJI[cheer.cheer]}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}

        {!activity.currentUser &&
          (choosing ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {(Object.keys(CHEERS) as Cheer[]).map((cheer) => (
                <Button key={cheer} size="sm" disabled={disabled} onClick={() => choose(cheer)}>
                  <span aria-hidden="true">{EMOJI[cheer]}</span>
                  {CHEERS[cheer]}
                </Button>
              ))}
            </div>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={() => (mine ? choose(null) : setChoosing(true))}
              className="mt-1.5 cursor-pointer rounded text-sm font-medium text-green-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
            >
              {mine ? "Take it back" : "Encourage"}
            </button>
          ))}
      </div>
    </li>
  );
}
