import { useState } from "react";

import AvatarArt from "./AvatarArt";
import Evolution from "./Evolution";
import GameBar from "./GameBar";
import NightSky from "./NightSky";
import Zone from "./Zone";
import { ItemChoices } from "./Wardrobe";
import { onBright } from "./gameStyles";
import { ITEM_NAMES, SLOTS } from "./themes";
import type { GameProps } from "./Game";
import { formatPercent, isOver, nextStage } from "../../utils/events";
import type { AvatarLook, AvatarSlot, EventAvatar } from "../../types";

/** Who they are here: what they have on, what they can put on, and what they'll become. */
export default function AvatarPlace({ event, participation, theme }: GameProps) {
  const [slot, setSlot] = useState<AvatarSlot>("OUTFIT");
  const { avatar, done, score, lane, achievements } = participation;
  const { look, stage, stageGoals, items } = avatar;
  const next = nextStage(participation);
  const over = isOver(event);
  const self: AvatarLook = { BODY: look.BODY, SKIN: look.SKIN, HAIR: look.HAIR, HAIR_COLOR: look.HAIR_COLOR };
  const unlocked = items.filter((item) => item.unlocked).length;
  const comesWith = (n: number) => items.filter((item) => item.stage === n).map(({ id }) => ITEM_NAMES[id]);

  const condition = ({ stage: n, achievement }: EventAvatar["items"][number]) =>
    achievement ? (achievements.find(({ id }) => id === achievement)?.condition ?? "") : `${theme.stages[n - 1].name}, at ${stageGoals[n - 1]} days`;

  return (
    <>
      <section className="relative overflow-x-clip bg-night text-white">
        <NightSky />
        <div className="relative mx-auto grid max-w-7xl gap-x-12 gap-y-8 px-5 pb-14 pt-6 lg:grid-cols-2">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <AvatarArt look={look} scene label={`Your avatar: ${theme.stages[stage - 1].name}`} className="mx-auto h-64 w-full sm:h-96" />
            <div className="mt-5 text-center">
              <p className="font-semibold text-sky">{participation.displayName}</p>
              <h1 className="game-title mt-1 text-4xl text-sun [--edge:#a85d00] sm:text-5xl">{theme.stages[stage - 1].name}</h1>
              <p className="mt-4 font-semibold">
                {theme.lanes[lane].name} · {participation.xpEarned} XP{score.percent !== null && ` · ${formatPercent(score.percent)} consistent`}
              </p>
            </div>
            {next && !over && (
              <div className="mx-auto mt-5 max-w-md [--event-night:#0a1033]">
                <GameBar done={done} goal={next.goal} label={`Days to ${theme.stages[next.stage - 1].name}`} fill="bg-sun" />
                <p className="mt-2 text-sm font-semibold text-sky">
                  {done} of {next.goal} days to {theme.stages[next.stage - 1].name}
                </p>
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h2 className="font-game text-2xl uppercase sm:text-3xl">Wardrobe</h2>
            <p className="mt-2">
              {unlocked} of {items.length} unlocked.{" "}
              {over ? "The event is over, so your avatar stays as it is." : "Everything is earned by showing up, and nothing is ever taken away."}
            </p>
            {!over && (
              <>
                <div role="group" aria-label="What to change" className="mb-5 mt-5 flex flex-wrap gap-2">
                  {SLOTS.map(({ slot: id, name }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={id === slot}
                      onClick={() => setSlot(id)}
                      className={`min-h-11 cursor-pointer rounded-lg px-3.5 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${id === slot ? "bg-lime text-night" : "bg-dusk hover:brightness-125"}`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <ItemChoices key={slot} event={event} avatar={avatar} slot={slot} condition={condition} />
              </>
            )}
          </div>
        </div>
      </section>

      <Zone className={`bg-sun text-night ${onBright}`} edge="var(--event-night)" title="What you become">
        <Evolution theme={theme} goals={stageGoals} self={self} reached={stage} describe={(n) => (n === 1 ? theme.stages[0].text : `${comesWith(n).join(", ")}.`)} />
      </Zone>
    </>
  );
}
