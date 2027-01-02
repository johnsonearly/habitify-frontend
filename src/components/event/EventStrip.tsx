import { Link } from "react-router-dom";

import { gameButton } from "./gameStyles";
import type { EventTheme } from "./themes";
import { isOver } from "../../utils/events";
import type { LiveEvent } from "../../types";

/** With fewer players than this, the numbers say more about single people than about the event. */
const ENOUGH_PLAYERS = 10;

/** Above the usual homepage: for an event that is just over, or one this page heard about too late to change. */
export default function EventStrip({ event, theme }: { event: LiveEvent; theme: EventTheme }) {
  const { id, name, status, results } = event;
  if (isOver(event) && results && results.players >= ENOUGH_PLAYERS) {
    return (
      <section aria-label={`${name}, the results`} className={`${theme.className} bg-night px-6 py-8 text-white`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-6">
          <div>
            <h2 className="font-game text-2xl uppercase text-sun sm:text-3xl">{name} is over.</h2>
            <p className="mt-1">The habits aren't.</p>
          </div>
          <dl className="flex flex-wrap gap-x-10 gap-y-4">
            <Result value={results.players} term="people played" />
            <Result value={results.daysShownUp} term="days shown up" />
            <Result value={results.finished} term="made it to the finish" />
          </dl>
          <Link to={`/events/${id}`} className={gameButton("lime")}>
            See how you did
          </Link>
        </div>
      </section>
    );
  }
  return (
    <Link
      to={`/events/${id}`}
      className={`${theme.className} block bg-night px-6 py-3 text-center font-semibold text-white underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white`}
    >
      <span className="font-game text-sun">{name}</span>{" "}
      {isOver(event) ? "is over. Were you in it? See how it went" : status === "ACTIVE" ? "is live. Build your avatar" : "is coming. See what it is"}
    </Link>
  );
}

const Result = ({ value, term }: { value: number; term: string }) => (
  <div className="flex flex-col-reverse">
    <dt className="text-sm font-semibold text-sky">{term}</dt>
    <dd className="font-game text-3xl leading-none">{value.toLocaleString()}</dd>
  </div>
);
