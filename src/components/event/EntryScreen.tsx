import { useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";

import Art from "./Art";
import Countdown from "./Countdown";
import Evolution from "./Evolution";
import NightSky from "./NightSky";
import QuestTicket from "./QuestTicket";
import Zone from "./Zone";
import { gameButton, gameLink, onBright } from "./gameStyles";
import type { EventTheme } from "./themes";
import { countVisit } from "../../api/services/events.service";
import { recordOnce } from "../../api/services/notifications.service";
import { useHabits } from "../../hooks/useHabits";
import { formatDay } from "../../utils/date";
import { rememberEvent } from "../../utils/eventIntent";
import { canJoin, describeDates, hasPlans, isOver, momentLabel, nextMoment, usualStageGoals, usualTarget } from "../../utils/events";
import type { LiveEvent } from "../../types";

interface Props {
  event: LiveEvent;
  theme: EventTheme;
  signedIn: boolean;
  onChanged: () => void;
}

/** The title screen: what this is, how long there is, and the way in. */
export default function EntryScreen({ event, theme, signedIn, onChanged }: Props) {
  const navigate = useNavigate();
  const { habits, isLoading } = useHabits(signedIn);
  const { id, status, name, days } = event;
  const moment = nextMoment(event);
  const over = isOver(event);
  const open = canJoin(event);
  const closed = status === "ACTIVE" && !open;
  const planned = habits.filter((habit) => hasPlans([habit]));
  const ready = signedIn && planned.length > 0;

  useEffect(() => countVisit(id, "ENTRY"), [id]);
  useEffect(() => {
    if (signedIn) recordOnce("LIVE_EVENT_SEEN");
  }, [signedIn]);

  /** The scenes before the event start there (see pages/HabitPage). */
  const enter = () => {
    if (open) rememberEvent(id);
    navigate("/create-habit");
  };

  return (
    <>
      <section className="relative bg-night text-white">
        <NightSky />
        <div className="relative mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-7xl items-center gap-x-8 gap-y-6 px-5 pb-12 pt-4 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="font-game text-base uppercase text-lime sm:text-lg">
              {over ? "The gates are closed." : status === "UPCOMING" ? theme.soon : status === "REGISTRATION" ? theme.doorsOpen : theme.live}
            </p>
            <h1 className="game-title mt-3 text-[clamp(2.6rem,14.2vw,7.5rem)] text-sun [--edge:#a85d00] lg:text-[clamp(4rem,7.6vw,7.5rem)]">{name}</h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed">
              {over ? "This round is over. Your habits don't need an event, though: any day is a good day to show up." : theme.intro}
            </p>
            {moment && (
              <div className="mt-6">
                <Countdown to={moment} label={momentLabel(status)} onZero={onChanged} />
              </div>
            )}
            <div className="mt-7 max-w-md">
              {open && (
                <button
                  type="button"
                  onClick={enter}
                  className={`w-full ${gameButton("lime", "lg")}`}
                >
                  {status === "REGISTRATION" ? "Save my spot" : `Enter ${name}`}
                </button>
              )}
              {status === "UPCOMING" &&
                (ready ? (
                  <p className="text-lg font-bold">You're ready. From {formatDay(event.opensOn)} you can join with the habits you have.</p>
                ) : (
                  <button type="button" disabled={signedIn && isLoading} onClick={enter} className={`w-full ${gameButton("lime", "lg")}`}>
                    Get ready
                  </button>
                ))}
              {(over || closed) && (
                <>
                  {closed && (
                    <p className="mb-5 text-lg font-bold">
                      This round ends {formatDay(event.endsOn)}, which is too soon to start. Keep showing up, and you'll be ready for the next one.
                    </p>
                  )}
                  <Link to={signedIn ? "/dashboard" : "/"} className={gameButton("lime")}>
                    {signedIn ? "Back to my habits" : "See what SquadUp is"}
                  </Link>
                </>
              )}
              {open && (
                <p className="mt-6 leading-relaxed text-white/85">
                  {signedIn
                    ? ready || isLoading
                      ? "Play with a habit you already have, or plan a new one."
                      : "You'll start with one small habit. It takes about 30 seconds."
                    : "Free, and it takes about 30 seconds to start."}{" "}
                  Leave whenever you like.
                </p>
              )}
              {open && !signedIn && (
                <p className="mt-2">
                  Already on SquadUp?{" "}
                  <Link to="/signin" onClick={() => rememberEvent(id)} className={gameLink}>
                    Sign in to enter
                  </Link>
                </p>
              )}
            </div>
          </div>
          <Art parts={theme.art.world()} label={theme.art.worldAlt} className="w-full max-lg:order-first max-lg:max-h-[30svh]" />
        </div>
      </section>

      {!over && (
        <>
          <Zone className={`bg-sun text-night ${onBright}`} edge="var(--event-night)" title="Your habits build your avatar">
            <Evolution theme={theme} goals={usualStageGoals(days)} />
          </Zone>
          <Zone className={`bg-sky text-night ${onBright}`} edge="var(--event-sun)" title="The quests">
            <dl className="mb-10 grid gap-x-10 gap-y-6 sm:grid-cols-3">
              <Fact term="How long">
                {days} days, {describeDates(event)}
              </Fact>
              <Fact term="Your mission">
                Show up on {usualTarget(days)} of {days} days
              </Fact>
              <Fact term="What you win">New looks, XP and the {name} badge</Fact>
            </dl>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {event.quests.map(({ quest, xp }) => (
                <QuestTicket key={quest} quest={quest} xp={xp} />
              ))}
            </ul>
          </Zone>
        </>
      )}
    </>
  );
}

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div>
    <dt className="font-semibold">{term}</dt>
    <dd className="mt-1 font-game text-xl uppercase leading-tight sm:text-2xl">{children}</dd>
  </div>
);
