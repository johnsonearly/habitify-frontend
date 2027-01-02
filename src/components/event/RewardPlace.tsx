import { Check } from "lucide-react";
import { Link } from "react-router-dom";

import Art from "./Art";
import AvatarArt from "./AvatarArt";
import CardMaker from "./CardMaker";
import GameBar from "./GameBar";
import Zone from "./Zone";
import { gameLink, onBright } from "./gameStyles";
import { ITEM_NAMES } from "./themes";
import type { GameProps } from "./Game";
import { formatShortDate } from "../../utils/date";
import { isOver, storyFor } from "../../utils/events";

/** What there is to win, what they have, and a card to show it. */
export default function RewardPlace({ event, participation, theme, habits, mine, firstName }: GameProps) {
  const { journey, achievements, avatar, xpEarned, questsCompleted } = participation;
  const over = isOver(event);
  const bringsItem = (id: string) => avatar.items.find(({ achievement }) => achievement === id);
  const earned = achievements.filter(({ earnedOn }) => earnedOn).length;
  return (
    <>
      <Zone level={1} className={`bg-coral text-night ${onBright}`} title="Rewards">
        <p className="-mt-3 mb-9 text-lg font-semibold">
          {questsCompleted} {questsCompleted === 1 ? "quest" : "quests"} done, {xpEarned.toLocaleString()} XP earned.
        </p>
        <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
          {journey
            .filter(({ quest }) => quest !== "FIRST_FIVE")
            .map(({ quest, done, goal, xp, completed }) => {
              const finish = quest === "FINISH";
              return (
                <li key={quest} className="flex items-center gap-5">
                  <Art parts={finish ? theme.art.trophy(completed) : theme.art.chest(completed)} className="w-28 shrink-0 sm:w-36" />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-game text-xl uppercase leading-tight">{finish ? `${event.name} badge` : "Halfway chest"}</h2>
                    <p className="mt-1 font-semibold">
                      {completed ? `Yours. +${xp} XP` : over ? "Maybe next time." : `+${xp} XP when you've shown up on ${goal} ${goal === 1 ? "day" : "days"}`}
                    </p>
                    {!completed && !over && (
                      <div className="mt-3">
                        <GameBar done={done} goal={goal} label={finish ? "Days to the badge" : "Days to the chest"} fill="bg-sun" />
                      </div>
                    )}
                    {completed && finish && (
                      <Link to="/profile" className={`mt-1 inline-block ${gameLink}`}>
                        It's on your profile
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
        </ul>
      </Zone>

      <Zone className={`bg-sky text-night ${onBright}`} edge="var(--event-coral)" title="Achievements">
        <div className="-mt-2 mb-8 flex items-center gap-3">
          <Art parts={theme.art.mascot(earned > 0 ? "cheering" : "waving")} className="h-20 w-16 shrink-0" />
          <p className="rounded-xl bg-white px-4 py-2.5 text-lg font-bold leading-snug">
            {earned === 0 ? (over ? "The habit is the real prize." : "Show up once and the first one is yours.") : `${earned} of ${achievements.length} are yours. Nobody can take those back.`}
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map(({ id, title, condition, earnedOn, done, goal }) => {
            const item = bringsItem(id);
            return (
              <li key={id} className={`flex gap-4 rounded-xl p-4 ${earnedOn ? "bg-lime" : "bg-white"}`}>
                <span aria-hidden="true" className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${earnedOn ? "bg-night text-lime" : "border-3 border-dashed border-night/30"}`}>
                  {earnedOn && <Check className="h-7 w-7" strokeWidth={4} />}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-game text-lg uppercase leading-tight">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed">{condition}</p>
                  <p className="mt-1 text-sm font-bold">
                    {earnedOn ? `Earned ${formatShortDate(earnedOn)}` : goal && done !== null ? `${done} of ${goal}` : over ? "Maybe next time" : "Still ahead"}
                    {item && ` · ${ITEM_NAMES[item.id]}`}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <AvatarArt look={avatar.look} className="h-36" />
          <div>
            <p className="text-lg font-bold">
              {avatar.items.filter(({ unlocked }) => unlocked).length} of {avatar.items.length} avatar items are yours.
            </p>
            <Link to={`/events/${event.id}/avatar`} className={`inline-block ${gameLink}`}>
              Open the wardrobe
            </Link>
          </div>
        </div>
      </Zone>

      {participation.done > 0 && (
        <Zone className="bg-night text-white" edge="var(--event-sky)" title="Show them">
          <CardMaker key={`${participation.status} ${participation.done}`} theme={theme} event={event} participation={participation} initialStory={storyFor(mine[0] ?? habits[0])} firstName={firstName} />
        </Zone>
      )}
    </>
  );
}
