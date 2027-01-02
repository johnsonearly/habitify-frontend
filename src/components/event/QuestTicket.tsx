import { Check } from "lucide-react";

import GameBar from "./GameBar";
import { describeQuest } from "../../utils/events";
import type { Quest } from "../../types";

interface Props {
  quest: Quest;
  xp: number;
  /** Only for someone who is in. */
  progress?: { done: number; goal: number; completed: boolean };
}

/** What to do and what it brings. Torn off like a ticket: the reward is the stub. */
export default function QuestTicket({ quest, xp, progress }: Props) {
  const { title, text } = describeQuest(quest, progress?.goal);
  const completed = progress?.completed ?? false;
  return (
    <li className={`flex overflow-hidden rounded-xl bg-white text-night ${completed ? "opacity-95" : ""}`}>
      <div className="min-w-0 flex-1 p-4 sm:p-5">
        <h3 className="font-game text-lg uppercase leading-tight sm:text-xl">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed sm:text-base">{text}</p>
        {progress && (
          <div className="mt-3">
            <GameBar done={progress.completed ? progress.goal : progress.done} goal={progress.goal} label={title} />
          </div>
        )}
      </div>
      <div
        className={`flex w-24 shrink-0 flex-col items-center justify-center border-l-4 border-dashed border-night/25 text-center transition-colors duration-500 sm:w-28 ${completed ? "bg-lime" : "bg-sky"}`}
      >
        {completed && <Check className="h-7 w-7" strokeWidth={4} aria-hidden="true" />}
        <span className={`font-game leading-none ${completed ? "text-base" : "text-2xl"}`}>+{xp}</span>
        <span className="mt-1 text-xs font-bold">{completed ? "XP earned" : "XP"}</span>
      </div>
    </li>
  );
}
