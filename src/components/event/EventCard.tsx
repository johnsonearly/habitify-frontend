import { useEffect } from "react";
import { X } from "lucide-react";
import { Link } from "react-router-dom";

import Art from "./Art";
import AvatarArt from "./AvatarArt";
import Countdown from "./Countdown";
import GameBar from "./GameBar";
import { gameButton } from "./gameStyles";
import { themeOf } from "./themes";
import { recordOnce } from "../../api/services/notifications.service";
import { describeStanding, momentLabel, nextMoment, nextStage, type EventMoment } from "../../utils/events";
import type { LiveEvent } from "../../types";

interface Props {
  event: LiveEvent;
  moment: EventMoment;
  /** Without a habit there is nothing to play with yet. */
  hasHabits: boolean;
  onClose: () => void;
  onChanged: () => void;
}

/** The event's door on the dashboard. Everything else about it is on the other side. */
export default function EventCard({ event, moment, hasHabits, onClose, onChanged }: Props) {
  const theme = themeOf(event.theme)!;
  const { name, participation, status } = event;
  const ends = nextMoment(event);

  useEffect(() => {
    if (moment === "invitation") recordOnce("LIVE_EVENT_SEEN");
  }, [moment]);

  const yours = hasHabits ? "Your habits build your avatar, and you already have the habits." : "Your habits build your avatar. One small habit is all you need.";
  const open = participation?.today.filter(({ completed }) => !completed).length ?? 0;
  const standing = participation ? describeStanding(participation) : "";
  const next = participation && nextStage(participation);
  const growing = next ? `${next.left} more ${next.left === 1 ? "day" : "days"} of showing up until you're ${theme.stages[next.stage - 1].name}.` : standing;
  const { title, text, action } = {
    upcoming: { title: `${name} is coming`, text: hasHabits ? "The gates open soon, and you already have the habits." : "The gates open soon. One small habit is all you need.", action: "Take a look" },
    invitation:
      status === "REGISTRATION"
        ? { title: `${name} starts soon`, text: `${theme.doorsOpen} ${yours}`, action: "Save my spot" }
        : { title: `${name} is live`, text: yours, action: "Enter" },
    waiting: { title: `You're in ${name}`, text: "Your avatar is ready. The first quests come with the first day.", action: "See my avatar" },
    "under-way": { title: open === 1 ? "One more quest" : open > 1 ? `${open} quests to go` : name, text: growing, action: open ? "To my quests" : "Back to the game" },
    completed: { title: `${name} completed`, text: standing, action: status === "ACTIVE" ? "Back to the game" : "See my results" },
    ended: { title: theme.over.title, text: standing, action: "See how it went" },
  }[moment];

  return (
    <section aria-label={name} className={`${theme.className} relative flex flex-wrap items-center gap-x-4 gap-y-3 overflow-hidden rounded-xl bg-night p-4 text-white sm:gap-x-6 sm:p-5 sm:flex-nowrap sm:px-7`}>
      {participation ? (
        <AvatarArt look={participation.avatar.look} mood={moment === "ended" || open ? "ready" : "cheering"} className="h-24 shrink-0 max-sm:-mb-1 max-sm:-ml-2 max-sm:h-20" />
      ) : (
        <Art parts={theme.art.mascot("ready")} className="h-20 shrink-0 max-sm:hidden" />
      )}
      <div className={`min-w-0 ${participation ? "flex-[1_1_10rem]" : "flex-[1_1_16rem]"}`}>
        <h2 className={`font-game text-xl uppercase leading-tight text-sun sm:text-2xl ${moment === "under-way" ? "" : "max-sm:pr-10"}`}>{title}</h2>
        <p className="mt-1 leading-relaxed max-sm:text-sm">{text}</p>
        {ends && moment !== "completed" && moment !== "under-way" && (
          <div className="mt-2 sm:hidden">
            <Countdown to={ends} label={momentLabel(status)} size="line" onZero={onChanged} />
          </div>
        )}
        {moment === "under-way" && participation && (
          <div className="mt-3 max-w-md [--event-night:#0a1033]">
            <GameBar done={participation.done} goal={next?.goal ?? participation.target} label={next ? `Days to ${theme.stages[next.stage - 1].name}` : `${name}, days to the finish`} />
          </div>
        )}
      </div>
      {ends && moment !== "completed" && (
        <div className="max-sm:hidden">
          <Countdown to={ends} label={momentLabel(status)} size="sm" showLabel onZero={onChanged} />
        </div>
      )}
      <Link to={`/events/${event.id}`} className={`shrink-0 max-sm:w-full ${gameButton("lime")}`}>
        {action}
      </Link>
      {moment !== "under-way" && (
        <button
          type="button"
          onClick={onClose}
          aria-label={`Hide ${name}`}
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/80 hover:bg-dusk hover:text-white focus-visible:outline-3 focus-visible:outline-white max-sm:absolute max-sm:right-1.5 max-sm:top-1.5"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
