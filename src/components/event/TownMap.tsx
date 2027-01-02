import Art from "./Art";
import type { Plot } from "./art/huss";
import type { EventTheme } from "./themes";
import { formatShortDate, parseDay } from "../../utils/date";
import type { EventDayState, Participation } from "../../types";

const PLOTS: Record<EventDayState, { plot: Plot; text: string }> = {
  SHOWED_UP: { plot: "lit", text: "you showed up" },
  TODAY: { plot: "today", text: "today, still open" },
  AHEAD: { plot: "ahead", text: "still to come" },
  REST: { plot: "park", text: "rest day" },
  MISSED: { plot: "dark", text: "no check-in" },
  BEFORE: { plot: "empty", text: "before you joined" },
};

const weekday = (iso: string) => new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(parseDay(iso));

/** The event as a town: one plot per day. */
export default function TownMap({ theme, calendar }: { theme: EventTheme; calendar: Participation["calendar"] }) {
  const tallest = theme.art.plot("lit", 1);
  return (
    <ol className="mx-auto grid max-w-6xl grid-cols-4 justify-items-center gap-x-1 gap-y-4 sm:grid-cols-7">
      {calendar.map(({ date, state }, i) => {
        const { plot, text } = PLOTS[state];
        return (
          <li key={date} className={`w-full text-center ${i % 2 ? "translate-y-3 sm:translate-y-7" : ""}`}>
            <Art parts={theme.art.plot(plot, i)} sizeOf={tallest} className="mx-auto w-full max-w-40" />
            <p aria-hidden="true" className={`mx-auto -mt-1 w-fit rounded px-1.5 py-0.5 text-sm font-bold ${state === "TODAY" ? "bg-night text-white" : ""}`}>
              {state === "TODAY" ? "Today" : `${weekday(date)} ${Number(date.slice(8))}`}
            </p>
            <span className="sr-only">
              {formatShortDate(date)}: {text}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
