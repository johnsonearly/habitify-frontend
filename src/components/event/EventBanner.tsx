import { useMemo } from "react";
import { ChevronRight } from "lucide-react";

import Art from "./Art";
import Countdown from "./Countdown";
import EnterLink from "./EnterLink";
import { gameLink } from "./gameStyles";
import type { EventTheme } from "./themes";
import TransitionLink from "../../layout/TransitionLink";
import { canJoin, describeDates, momentLabel, nextMoment } from "../../utils/events";
import { isSignedIn } from "../../utils/session";
import type { LiveEvent } from "../../types";

interface Props {
  event: LiveEvent;
  theme: EventTheme;
  onChanged: () => void;
}

/** An event that is coming or on, as a guest on the homepage. Everything else about it is one tap away. On a phone it's a single line. */
export default function EventBanner({ event, theme, onChanged }: Props) {
  const { id, name, status } = event;
  const world = useMemo(() => theme.art.world(), [theme]);
  const moment = nextMoment(event);
  const signedIn = isSignedIn();
  const closed = status === "ACTIVE" && !canJoin(event) && !signedIn;
  const live = status === "ACTIVE" && <span className="rounded-md bg-coral px-2 py-1 font-game text-xs uppercase leading-none text-night">Live</span>;

  return (
    <section aria-label={name} className={`${theme.className} md:px-6 md:pt-4`}>
      <TransitionLink
        to={signedIn ? `/events/${id}` : `/events/${id}/about`}
        className="flex min-h-11 items-center justify-center gap-2.5 bg-night px-4 text-sm font-semibold text-white focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white md:hidden"
      >
        {live}
        <span className="font-game text-base uppercase text-sun">{name}</span>
        <span className="flex items-center">
          {signedIn ? "Open" : "See what it is"}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </TransitionLink>
      <div className="relative mx-auto hidden max-w-7xl items-center overflow-hidden rounded-2xl bg-night text-white md:grid md:grid-cols-[1fr_12rem] lg:grid-cols-[1fr_auto_15rem]">
        <div className="px-6 py-4">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
            {live}
            {describeDates(event)}
          </p>
          <h2 className="mt-2.5 font-game text-3xl uppercase leading-none text-sun">{name}</h2>
          <p className="mt-1.5 leading-relaxed">
            In this town while everyone else is  out playing you're locked in.... Huss huss huss.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            {!closed && <EnterLink event={event} size="sm" />}
            <TransitionLink to={`/events/${id}/about`} className={`text-sm ${gameLink}`}>
              What is {name}?
            </TransitionLink>
          </div>
        </div>
        <div className="hidden lg:block">
          {moment && <Countdown to={moment} label={momentLabel(status)} size="sm" showLabel onZero={onChanged} />}
        </div>
        <div className="relative self-stretch">
          <Art parts={world} className="absolute inset-0 h-full w-full p-2" />
        </div>
      </div>
    </section>
  );
}
