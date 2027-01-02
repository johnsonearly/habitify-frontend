import { useMemo } from "react";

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

/** An event that is coming or on, as a guest on the homepage. Everything else about it is one tap away. */
export default function EventBanner({ event, theme, onChanged }: Props) {
  const { id, name, days, status } = event;
  const world = useMemo(() => theme.art.world(), [theme]);
  const moment = nextMoment(event);
  const closed = status === "ACTIVE" && !canJoin(event) && !isSignedIn();

  return (
    <section aria-label={name} className={`${theme.className} px-4 pt-3 sm:px-6 sm:pt-4`}>
      <div className="relative mx-auto grid max-w-7xl items-center overflow-hidden rounded-2xl bg-night text-white md:grid-cols-[1fr_12rem] lg:grid-cols-[1fr_auto_15rem]">
        <div className="p-4 sm:px-6">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
            {status === "ACTIVE" && <span className="rounded-md bg-coral px-2 py-1 font-game text-xs uppercase leading-none text-night">Live</span>}
            {describeDates(event)}
          </p>
          <h2 className="mt-2.5 font-game text-2xl uppercase leading-none text-sun sm:text-3xl">{name}</h2>
          <p className="mt-1.5 text-sm leading-relaxed sm:text-base">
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
        <div className="relative hidden self-stretch md:block">
          <Art parts={world} className="absolute inset-0 h-full w-full p-2" />
        </div>
      </div>
    </section>
  );
}
