import { Link } from "react-router-dom";

import AvatarArt from "./AvatarArt";
import { gameButton } from "./gameStyles";
import { themeOf } from "./themes";
import { isOver } from "../../utils/events";
import type { LiveEvent, Participation } from "../../types";

/** An event on someone's own profile: who they are in it, or who they became. */
export default function EventKeepsake({ event, participation }: { event: LiveEvent; participation: Participation }) {
  const theme = themeOf(event.theme)!;
  const { avatar, done, status, xpEarned } = participation;
  return (
    <section aria-label={event.name} className={`${theme.className} flex flex-wrap items-center gap-x-6 gap-y-4 rounded-xl bg-night p-5 text-white sm:px-7`}>
      <AvatarArt look={avatar.look} mood={status === "COMPLETED" ? "cheering" : "ready"} className="my-2 h-28 shrink-0" />
      <div className="min-w-0 flex-[1_1_10rem]">
        <p className="font-semibold text-sky">
          {event.name}
          {status === "COMPLETED" && ", completed"}
        </p>
        <h2 className="font-game text-2xl uppercase leading-tight text-sun">{theme.stages[avatar.stage - 1].name}</h2>
        <p className="mt-1">
          {done} {done === 1 ? "day" : "days"} shown up · {xpEarned.toLocaleString()} XP
        </p>
      </div>
      <Link to={`/events/${event.id}${isOver(event) ? "" : "/avatar"}`} className={`max-sm:w-full ${gameButton("lime")}`}>
        {isOver(event) ? "See my results" : "My avatar"}
      </Link>
    </section>
  );
}
