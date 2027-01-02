import type { ReactNode } from "react";

import AvatarArt from "../AvatarArt";
import { STAGE_LOOKS } from "../art/avatar";
import { gameLink } from "../gameStyles";
import { ITEM_NAMES, type EventTheme } from "../themes";
import Pick from "./Pick";
import { BODIES, HAIRS, SKINS, starterLook } from "./plans";
import { usualStageGoals } from "../../../utils/events";
import type { BuildScene, GameDraft } from "../../../utils/habitDraft";
import type { AvatarItem } from "../../../types";

/** Who they are in the event. The next stage is shown, and what comes after it stays a surprise. */
export function YouScene({ theme, game, days, onChange }: { theme: EventTheme; game: GameDraft; days: number; onChange: (changes: Partial<GameDraft>) => void }) {
  const look = starterLook(game);
  const row = (name: string, items: AvatarItem[], slot: "SKIN" | "HAIR", key: "skin" | "hair") => (
    <div role="group" aria-label={name}>
      <p className="mb-1.5 font-bold">{name}</p>
      <div className="grid grid-cols-6 gap-1.5">
        {items.map((item) => (
          <Pick key={item} on={game[key] === item} label={ITEM_NAMES[item]} onClick={() => onChange({ [key]: item })} className="flex justify-center p-1.5">
            <AvatarArt look={{ ...look, [slot]: item }} still className="h-14 max-w-full" />
          </Pick>
        ))}
      </div>
    </div>
  );
  return (
    <div className="space-y-6">
      <ol className="flex items-end justify-between gap-1 rounded-xl bg-dusk px-3 pb-4 pt-5 text-center sm:px-6" aria-label="How your character grows">
        {theme.stages.map(({ name }, i) => (
          <li key={name} className={i === 0 ? "w-[30%]" : i === 1 ? "w-[22%]" : "w-[14%]"}>
            <AvatarArt
              look={i === 0 ? look : { ...STAGE_LOOKS[i], BODY: look.BODY, SKIN: look.SKIN, HAIR: look.HAIR, HAIR_COLOR: look.HAIR_COLOR, BACKDROP: undefined }}
              mood={i === 0 ? "cheering" : "ready"}
              still={i > 0}
              className={`mx-auto max-w-full ${i === 0 ? "h-28 sm:h-36" : i === 1 ? "h-20 sm:h-24" : "h-14 brightness-0 opacity-50 sm:h-16"}`}
            />
            <p className={`mt-2 leading-tight ${i === 0 ? "font-game text-base uppercase text-sun" : "text-xs font-semibold"}`}>{i < 2 ? name : "?"}</p>
            {i < 2 && <p className="text-xs">{i === 0 ? "You, now" : `${usualStageGoals(days)[1]} ${usualStageGoals(days)[1] === 1 ? "day" : "days"} in`}</p>}
          </li>
        ))}
      </ol>
      <div role="group" aria-label="Look">
        <p className="mb-1.5 font-bold">Look</p>
        <div className="grid grid-cols-2 gap-2">
          {BODIES.map(({ body, hair }) => (
            <Pick
              key={body}
              on={look.BODY === body}
              // The hair changes along, unless they picked one themselves.
              onClick={() => onChange({ body, ...(BODIES.some((other) => other.hair === game.hair) && { hair }) })}
              className="flex items-center justify-center gap-3 px-2 py-2"
            >
              <AvatarArt look={{ ...look, BODY: body, HAIR: look.BODY === body ? look.HAIR : hair }} still className="h-16" />
              {ITEM_NAMES[body]}
            </Pick>
          ))}
        </div>
      </div>
      {row("Skin", SKINS, "SKIN", "skin")}
      {row("Hair", HAIRS, "HAIR", "hair")}
    </div>
  );
}

interface SummaryProps {
  theme: EventTheme;
  game: GameDraft;
  mission: string;
  schedule: string | null;
  firstName: string | null;
  signedIn: boolean;
  onEdit: (scene: BuildScene) => void;
  onChange: (changes: Partial<GameDraft>) => void;
}

/** Everything on one card, with a way back to each part. */
export function GoScene({ theme, game, mission, schedule, firstName, signedIn, onEdit, onChange }: SummaryProps) {
  const own = game.habitIds.length > 0;
  return (
    <div>
      <div className="flex items-center gap-4 rounded-xl bg-dusk p-4 sm:gap-7 sm:p-6">
        <div className="shrink-0 text-center">
          <AvatarArt look={starterLook(game)} mood="cheering" className="h-32 w-24 sm:h-44 sm:w-32" />
          <p className="mt-2 text-sm font-bold text-sun">{theme.stages[0].name}</p>
          <Edit what="your character" onClick={() => onEdit("you")} />
        </div>
        <dl className="min-w-0 flex-1 space-y-3.5">
          <Row term="Mission" edit={<Edit what="your mission" onClick={() => onEdit(own ? "mine" : "action")} />}>
            {mission}
          </Row>
          <Row term="Lane" edit={<Edit what="your lane" onClick={() => onEdit("lane")} />}>
            {game.lane && theme.lanes[game.lane].name}
          </Row>
          {schedule && (
            <Row term="Showing up" edit={<Edit what="your days" onClick={() => onEdit("days")} />}>
              {schedule}
            </Row>
          )}
        </dl>
      </div>
      {signedIn && (
        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-lg p-2 has-focus-visible:outline-3 has-focus-visible:outline-white">
          <input type="checkbox" checked={game.showName} onChange={() => onChange({ showName: !game.showName })} className="mt-1 h-5 w-5 shrink-0 accent-lime" />
          <span>
            Show my first name{firstName ? `, ${firstName},` : ""} on the leaderboard
            <span className="mt-0.5 block text-sm text-white/85">Otherwise you're "Player" and a number. Others see your character and your score, never your habits.</span>
          </span>
        </label>
      )}
    </div>
  );
}

const Row = ({ term, edit, children }: { term: string; edit: ReactNode; children: ReactNode }) => (
  <div>
    <dt className="flex items-center justify-between gap-3 text-sm font-semibold text-sky">
      {term}
      {edit}
    </dt>
    <dd className="text-lg font-bold leading-snug [overflow-wrap:anywhere]">{children}</dd>
  </div>
);

const Edit = ({ what, onClick }: { what: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className={`cursor-pointer text-sm text-white ${gameLink}`}>
    Change<span className="sr-only"> {what}</span>
  </button>
);
