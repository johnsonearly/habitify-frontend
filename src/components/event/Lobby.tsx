import { useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import AvatarArt from "./AvatarArt";
import CardMaker from "./CardMaker";
import Countdown from "./Countdown";
import Feedback from "./Feedback";
import GameBar from "./GameBar";
import JoinPanel from "./JoinPanel";
import Leave from "./Leave";
import NightSky from "./NightSky";
import QuestTicket from "./QuestTicket";
import TodaysMission from "./TodaysMission";
import Zone from "./Zone";
import { gameButton, gameLink, onBright } from "./gameStyles";
import type { GameProps } from "./Game";
import { useLeaderboard } from "../../hooks/useLiveEvents";
import { rememberEvent } from "../../utils/eventIntent";
import { dayNumber, describeRank, describeScore, describeStanding, formatPercent, hasPlans, isOver, momentLabel, nextMoment, nextStage, storyFor } from "../../utils/events";

/** Where people come back to: who they are here, how it's going, and today's habit. Afterwards, how it went. */
export default function Lobby(props: GameProps) {
  const { event, participation, theme, habits, mine, today, loading, firstName, newHabitId, arrived, onNewHabitSeen, onChanged } = props;
  const navigate = useNavigate();
  const [choosing, setChoosing] = useState(newHabitId !== undefined && (participation.canChoose || participation.needsHabit));
  const { score, avatar, lane } = participation;
  const over = isOver(event);
  const active = event.status === "ACTIVE";
  const completed = participation.status === "COMPLETED";
  const { board } = useLeaderboard(event.id, lane, 0, active || over);
  const moment = nextMoment(event);
  const next = nextStage(participation);
  const stage = theme.stages[avatar.stage - 1];
  const showedUp = participation.today.some(({ quest, completed }) => quest === "SHOW_UP" && completed);
  const lines = showedUp ? theme.doneForToday : theme.greetings;
  const line = arrived
    ? active
      ? `You're in${firstName ? `, ${firstName}` : ""}! ${today.length > 0 ? "Your first quest is right here." : "Your first quest comes with your first planned day."}`
      : "Your spot is saved. I'll keep the lights on."
    : active && !loading && mine.length > 0 ? (today.length === 0 ? theme.restDay.title : lines[new Date().getDate() % lines.length]) : null;
  const rank = board?.me ? describeRank(board.me, theme.lanes[lane].name, board.isFinal) : null;
  const closeChoice = () => {
    setChoosing(false);
    onNewHabitSeen();
  };
  const to = (place: string) => `/events/${event.id}/${place}`;

  return (
    <>
      <section className="relative overflow-x-clip bg-night text-white">
        <NightSky />
        <div className="relative mx-auto grid max-w-7xl gap-x-12 gap-y-5 px-5 pb-10 pt-4 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pb-14">
          <div className="relative flex flex-col items-center">
            {line && (
              <p className="relative z-10 rounded-xl bg-white px-4 py-2.5 text-center font-semibold leading-snug text-night lg:mb-2">
                {line}
                <span aria-hidden="true" className="absolute -bottom-1.5 left-1/2 -ml-1.5 h-3 w-3 bg-white" />
              </p>
            )}
            <Link to={to("avatar")} aria-label="Your avatar" className="mt-4 block w-full rounded-xl focus-visible:outline-3 focus-visible:outline-white">
              <AvatarArt look={avatar.look} scene mood={completed || showedUp || arrived ? "cheering" : "ready"} className="mx-auto h-[34svh] max-h-120 min-h-56 w-full lg:h-120" />
            </Link>
          </div>

          <div>
            <p className="font-game text-base uppercase text-lime">
              {over ? "Final results" : active ? `Day ${dayNumber(event)} of ${event.days}` : theme.doorsOpen}
            </p>
            <h1 className="game-title mt-1.5 text-[clamp(2.1rem,9.5vw,4.5rem)] text-sun [--edge:#a85d00]">
              {over ? (completed ? theme.finish.title : theme.over.title) : stage.name}
            </h1>
            <p className="mt-4 text-lg leading-relaxed">
              {over ? (
                <>
                  {completed ? theme.finish.text : theme.over.text} {firstName ?? participation.displayName}, you finished as <strong>{stage.name}</strong>.
                </>
              ) : !active ? (
                "You're in. Your avatar is ready, and your first quests come with the first day."
              ) : next ? (
                <>
                  <strong>
                    {next.left} more {next.left === 1 ? "day" : "days"}
                  </strong>{" "}
                  of showing up until you're {theme.stages[next.stage - 1].name}.
                </>
              ) : (
                stage.text
              )}
            </p>
            {active && next && (
              <div className="mt-3 max-w-md [--event-night:#0a1033]">
                <GameBar done={participation.done} goal={next.goal} label={`Days to ${theme.stages[next.stage - 1].name}`} fill="bg-sun" />
              </div>
            )}

            {active && today.some(({ todayStatus }) => todayStatus === null) && (
              <a href="#mission" className={`mt-6 w-full sm:w-auto ${gameButton("lime")}`}>
                {showedUp ? "What's left for today" : "Today's mission"}
              </a>
            )}

            {(active || over) && (
              <dl className="mt-6 grid grid-cols-2 gap-3 sm:max-w-lg">
                <Stat term="Consistency" value={score.percent === null ? "–" : formatPercent(score.percent)} text={describeScore(score)} to={to("leaderboard")} className="bg-sky" />
                <Stat
                  term={theme.lanes[lane].name}
                  value={board?.me?.rank ? `#${board.me.rank}` : "–"}
                  text={!board ? "Looking you up..." : rank && !board.me?.rank ? rank.title : `of ${board.ranked} ranked`}
                  to={to("leaderboard")}
                  className="bg-lime"
                />
              </dl>
            )}
            {over && (
              <dl className="mt-3 grid grid-cols-3 gap-3 sm:max-w-lg">
                <Fact term="days shown up" value={participation.done} />
                <Fact term="achievements" value={participation.achievements.filter(({ earnedOn }) => earnedOn).length} />
                <Fact term="XP from quests" value={participation.xpEarned} />
              </dl>
            )}
            {moment && (
              <div className="mt-6">
                <Countdown to={moment} label={momentLabel(event.status)} size="sm" showLabel onZero={onChanged} />
              </div>
            )}
          </div>
        </div>
      </section>

      {active && (
        <Zone className={`bg-sun text-night ${onBright}`} edge="var(--event-night)" id="mission" title="Today's mission">
          {participation.needsHabit && !loading ? (
            <div className="max-w-xl">
              <p className="text-lg leading-relaxed">The habit you played with isn't going any more. Everything you earned stays. Bring another habit to carry on.</p>
              <button type="button" onClick={() => setChoosing(true)} className={`mt-5 ${gameButton("lime")}`}>
                Bring a habit
              </button>
            </div>
          ) : (
            <div className="grid gap-x-8 gap-y-9 lg:grid-cols-2">
              <TodaysMission {...props} />
              {participation.today.length > 0 && (
                <div>
                  <h3 className="mb-3 text-lg font-bold">What it unlocks</h3>
                  <ul className="space-y-3">
                    {participation.today.map((quest) => (
                      <QuestTicket key={quest.quest} quest={quest.quest} xp={quest.xp} progress={quest} />
                    ))}
                  </ul>
                  <Link to={to("quests")} className={`mt-4 inline-block ${gameLink}`}>
                    All quests
                  </Link>
                </div>
              )}
            </div>
          )}
        </Zone>
      )}

      {over && (
        <>
          <Zone className={`bg-grass text-night ${onBright}`} edge="var(--event-night)" title="How it went">
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed">
              <p className="font-bold">{describeStanding(participation)}</p>
              {rank && (
                <p>
                  {rank.title}. {rank.text}
                </p>
              )}
              <p>The event is over. Your habits, your XP and everything here stay.</p>
            </div>
            <Feedback event={event} answer={participation.feedback} />
          </Zone>
          {participation.done > 0 && (
            <Zone className="bg-night text-white" edge="var(--event-grass)" title="Show them">
              <CardMaker theme={theme} event={event} participation={participation} initialStory={storyFor(mine[0] ?? habits[0])} firstName={firstName} />
            </Zone>
          )}
        </>
      )}

      {!over && (
        <Zone className="bg-night text-white" edge={active ? "var(--event-sun)" : undefined} title="Your setup">
          <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-3">
            <Setting term="Your lane">{theme.lanes[lane].name}</Setting>
            <Setting term="You play with">{mine.length ? mine.map(({ title }) => title).join(", ") : loading ? "..." : "No habit right now"}</Setting>
            <Setting term="Others see you as">
              {participation.displayName}
              <NameSwitch {...props} />
            </Setting>
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
            {participation.canChoose && (
              <button type="button" onClick={() => setChoosing(true)} className={gameButton("white", "sm")}>
                Change habit or lane
              </button>
            )}
            <Link to="/settings#email" className={gameLink}>
              Get your week by email
            </Link>
            {!completed && <Leave event={event} />}
          </div>
        </Zone>
      )}

      {choosing && !loading && (
        <JoinPanel
          event={event}
          participation={participation}
          theme={theme}
          habits={habits.filter((habit) => hasPlans([habit]) || participation.habitIds.includes(habit.habitId))}
          habitId={newHabitId}
          onDone={closeChoice}
          onClose={closeChoice}
          onNewHabit={() => {
            rememberEvent(event.id);
            navigate("/create-habit");
          }}
        />
      )}
    </>
  );
}

const Stat = ({ term, value, text, to, className }: { term: string; value: string; text: string; to: string; className: string }) => (
  <div className={`relative flex flex-col rounded-xl p-4 text-night transition hover:brightness-105 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white ${className}`}>
    <dt className="text-sm font-bold leading-tight">
      <Link to={to} className="outline-none after:absolute after:inset-0">
        {term}
      </Link>
    </dt>
    <dd className="mt-auto pt-2">
      <span className="font-game text-3xl leading-none sm:text-4xl">{value}</span>
      <span className="mt-1 block text-sm font-semibold leading-snug">{text}</span>
    </dd>
    <ChevronRight className="absolute right-2.5 top-3.5 h-4 w-4" aria-hidden="true" />
  </div>
);

const Fact = ({ term, value }: { term: string; value: number }) => (
  <div className="flex flex-col-reverse justify-end rounded-xl bg-dusk p-3.5">
    <dt className="mt-1 text-sm font-semibold leading-snug">{term}</dt>
    <dd className="font-game text-2xl leading-none text-sun">{value.toLocaleString()}</dd>
  </div>
);

const Setting = ({ term, children }: { term: string; children: ReactNode }) => (
  <div>
    <dt className="text-sm font-semibold text-sky">{term}</dt>
    <dd className="mt-1 text-lg font-bold [overflow-wrap:anywhere]">{children}</dd>
  </div>
);

function NameSwitch({ participation, takePart }: GameProps) {
  const { showName } = participation;
  return (
    <button
      type="button"
      disabled={takePart.isSaving}
      onClick={() => void takePart.change({ showName: !showName }).catch(() => {})}
      className={`mt-1 block cursor-pointer text-sm ${gameLink}`}
    >
      {showName ? "Hide my name" : "Show my first name"}
    </button>
  );
}
