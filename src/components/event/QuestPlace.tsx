import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import GameBar from "./GameBar";
import QuestTicket from "./QuestTicket";
import TodaysMission from "./TodaysMission";
import TownMap from "./TownMap";
import Zone from "./Zone";
import { gameLink, onBright } from "./gameStyles";
import type { GameProps } from "./Game";
import { formatDay } from "../../utils/date";
import { describeScore, describeStanding, isOver } from "../../utils/events";
import type { QuestProgress } from "../../types";

/** Everything there is to do: today, this week and over the whole event. */
export default function QuestPlace(props: GameProps) {
  const { event, participation, theme } = props;
  const { today, week, journey, calendar, done, target, score } = participation;
  const active = event.status === "ACTIVE";
  return (
    <>
      <Zone level={1} className={`bg-sun text-night ${onBright}`} title="Quests">
        {active ? (
          <div className="grid gap-x-8 gap-y-10 lg:grid-cols-2">
            <TodaysMission {...props} />
            {today.length > 0 && <Tickets title="Today" quests={today} />}
            {week && (
              <Tickets title={`Week ${week.number}, until ${formatDay(week.endsOn)}`} quests={week.quests}>
                {week.quests.some(({ quest, completed }) => quest === "REFLECT" && !completed) && (
                  <Link to={`/events/${event.id}/reflection`} className={`mt-3 inline-block ${gameLink}`}>
                    Go to my weekly reflection
                  </Link>
                )}
              </Tickets>
            )}
            <Tickets title="The whole event" quests={journey} />
          </div>
        ) : (
          <>
            <p className="mb-6 max-w-xl text-lg">{isOver(event) ? "The quests are over. This is how far you got." : "Your first daily quests come with the first day. These run through the whole event."}</p>
            <div className="lg:w-1/2">
              <Tickets title="The whole event" quests={journey} />
            </div>
          </>
        )}
      </Zone>

      <Zone className={`bg-grass text-night ${onBright}`} edge="var(--event-sun)" title={`Your ${event.days} days`}>
        <p className="-mt-3 mb-8 max-w-xl text-lg">{theme.map.text}</p>
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 font-game text-2xl uppercase">
            {done} of {target} days
          </p>
          <GameBar done={done} goal={target} label="Days to the finish" fill="bg-sun" />
          <p className="mt-4 text-lg font-semibold">{describeStanding(participation)}</p>
          {score.counted > 0 && <p className="mt-1">So far you did {describeScore(score)}.</p>}
        </div>
        <TownMap theme={theme} calendar={calendar} />
      </Zone>
    </>
  );
}

const Tickets = ({ title, quests, children }: { title: string; quests: QuestProgress[]; children?: ReactNode }) => (
  <div>
    <h2 className="mb-3 text-lg font-bold">{title}</h2>
    <ul className="space-y-3">
      {quests.map((quest) => (
        <QuestTicket key={quest.quest} quest={quest.quest} xp={quest.xp} progress={quest} />
      ))}
    </ul>
    {children}
  </div>
);
