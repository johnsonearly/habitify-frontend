import { useEffect, useState } from "react";

import AvatarArt from "./AvatarArt";
import Countdown from "./Countdown";
import GameScreen from "./GameScreen";
import NightSky from "./NightSky";
import { gameButton, onBright } from "./gameStyles";
import type { GameProps } from "./Game";
import type { EventTheme } from "./themes";
import LoadError from "../dashboard/ui/LoadError";
import { recordOnce } from "../../api/services/notifications.service";
import { useLeaderboard } from "../../hooks/useLiveEvents";
import { describeRank, describeScore, formatPercent, nextMoment } from "../../utils/events";
import type { Lane, LeaderboardEntry, Participation } from "../../types";

const PODIUM = [
  { place: 2, step: "h-16 sm:h-24", color: "bg-[#c9d2ff]" },
  { place: 1, step: "h-24 sm:h-36", color: "bg-sun" },
  { place: 3, step: "h-10 sm:h-16", color: "bg-[#ff9d5c]" },
];

/** People in the same lane, by how much of their own plan they did. */
export default function BoardPlace({ event, participation, theme, onChanged }: GameProps) {
  const [lane, setLane] = useState<Lane>(participation.lane);
  const [page, setPage] = useState(0);
  const [shown, setShown] = useState<LeaderboardEntry | null>(null);
  const started = event.status !== "REGISTRATION";
  const { board, isLoading, error, refetch } = useLeaderboard(event.id, lane, page, started);
  const moment = nextMoment(event);

  useEffect(() => recordOnce("LEADERBOARD_VIEWED"), []);

  const top = page === 0 ? (board?.entries.slice(0, 3) ?? []) : [];
  const rest = board?.entries.slice(top.length) ?? [];
  const me = board?.me;
  const mine = me && describeRank(me, theme.lanes[lane].name, board.isFinal);

  return (
    <>
      <section className="relative overflow-x-clip bg-night text-white">
        <NightSky />
        <div className="relative mx-auto max-w-4xl px-5 pb-14 pt-8">
          <h1 className="game-title text-4xl text-sun [--edge:#a85d00] sm:text-6xl">{board?.isFinal ? "Final ranks" : "Ranks"}</h1>
          <div role="group" aria-label="Lane" className="mt-7 flex flex-wrap gap-2">
            {(Object.keys(theme.lanes) as Lane[]).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === lane}
                onClick={() => {
                  setLane(id);
                  setPage(0);
                }}
                className={`min-h-11 cursor-pointer rounded-lg px-3.5 py-1.5 text-left text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${id === lane ? "bg-sky text-night" : "bg-dusk hover:brightness-125"}`}
              >
                {theme.lanes[id].name}
                {id === participation.lane && <span className="font-semibold"> (yours)</span>}
              </button>
            ))}
          </div>

          {!started ? (
            <div className="mt-10">
              <p className="mb-5 text-lg">Everyone starts at zero. The board fills up once the event is on.</p>
              {moment && <Countdown to={moment} label="It starts in" onZero={onChanged} />}
            </div>
          ) : error ? (
            <div className="mt-8 rounded-xl bg-white text-night">
              <LoadError title="We couldn't load the ranks" error={error} onRetry={() => void refetch()} />
            </div>
          ) : isLoading || !board ? (
            <p role="status" className="mt-10 font-game text-xl uppercase">
              Counting...
            </p>
          ) : (
            <>
              {me && mine && (
                <div className={`mt-7 flex items-center gap-4 rounded-xl bg-lime p-4 text-night sm:gap-6 sm:px-6 ${onBright}`}>
                  <AvatarArt look={participation.avatar.look} still className="h-24 shrink-0" />
                  <div>
                    <h2 className="font-game text-xl uppercase leading-tight sm:text-2xl">{mine.title}</h2>
                    <p className="mt-1.5 font-semibold">{mine.text}</p>
                    {me.percent !== null && (
                      <p className="mt-0.5 text-sm">
                        {formatPercent(me.percent)}: {describeScore(me)}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {board.ranked === 0 ? (
                <div className="mt-10 max-w-lg">
                  <p className="font-game text-xl uppercase">Nobody's on the board yet.</p>
                  <p className="mt-2 text-lg leading-relaxed">It takes a few sessions to be ranked. {board.players > 0 && `${board.players} ${board.players === 1 ? "player is" : "players are"} warming up in this lane.`}</p>
                </div>
              ) : (
                <>
                  {top.length > 0 && (
                    <ol aria-label="The first three" className="mt-10 flex items-end justify-center gap-2 sm:gap-4">
                      {PODIUM.map(({ place, step, color }) => {
                        const entry = top[place - 1];
                        return entry ? (
                          <li key={place} className="w-1/3 max-w-52 text-center" style={{ order: place === 2 ? 0 : place === 1 ? 1 : 2 }}>
                            <button type="button" onClick={() => setShown(entry)} className="block w-full cursor-pointer rounded-t-xl focus-visible:outline-3 focus-visible:outline-white">
                              <AvatarArt look={entry.look} mood={place === 1 ? "cheering" : "ready"} className={place === 1 ? "mx-auto h-32 max-w-full sm:h-48" : "mx-auto h-24 max-w-full sm:h-36"} />
                              <span className="mt-1 block truncate px-1 text-sm font-bold sm:text-base">{entry.you ? "You" : entry.name}</span>
                              <span className="block font-game text-lg text-lime sm:text-2xl">{formatPercent(entry.percent)}</span>
                              <span className={`mt-2 flex items-center justify-center rounded-t-lg text-night ${step} ${color}`}>
                                <span className="font-game text-2xl sm:text-4xl">
                                  <span className="sr-only">Rank </span>
                                  {entry.rank}
                                </span>
                              </span>
                            </button>
                          </li>
                        ) : null;
                      })}
                    </ol>
                  )}
                  {rest.length > 0 && (
                    <ol aria-label="Ranking" className="space-y-2 border-t-4 border-dusk pt-4">
                      {rest.map((entry, i) => (
                        <li key={`${entry.rank} ${i}`}>
                          <button
                            type="button"
                            onClick={() => setShown(entry)}
                            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-5 sm:px-5 ${entry.you ? "bg-lime text-night" : "bg-dusk hover:brightness-125"}`}
                          >
                            <span className="w-9 shrink-0 font-game text-lg sm:w-12 sm:text-2xl">{entry.rank}</span>
                            <AvatarArt look={entry.look} still className="h-16 w-12 shrink-0" />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-bold">{entry.you ? `${entry.name} (you)` : entry.name}</span>
                              <span className="block text-sm">{theme.stages[entry.stage - 1]?.name}</span>
                            </span>
                            <span className="shrink-0 text-right">
                              <span className="block font-game text-lg sm:text-xl">{formatPercent(entry.percent)}</span>
                              <span className="block text-sm">
                                {entry.completed} of {entry.counted}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                  {board.pages > 1 && (
                    <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4">
                      <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} className={gameButton("white", "sm")}>
                        Higher
                      </button>
                      <span className="text-sm font-semibold">
                        {page + 1} of {board.pages}
                      </span>
                      <button type="button" disabled={page + 1 >= board.pages} onClick={() => setPage(page + 1)} className={gameButton("white", "sm")}>
                        Lower
                      </button>
                    </nav>
                  )}
                  {board.players > board.ranked && (
                    <p className="mt-5 text-sm text-white/85">
                      {board.players - board.ranked} more {board.players - board.ranked === 1 ? "player is" : "players are"} warming up.
                    </p>
                  )}
                </>
              )}
            </>
          )}

          <details className="mt-10 rounded-xl bg-dusk p-5">
            <summary className="cursor-pointer rounded font-bold focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white">How the score works</summary>
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed">
              <li>It's the share of your planned sessions you did. Three a week or every day, one habit or three: everyone can reach 100%.</li>
              <li>A small version counts as done. Rest days and the time before you joined don't count.</li>
              <li>A missed day counts once it's over everywhere in the world, so that takes until the next day.</li>
              <li>A change of plan, a break or stopping a habit works from the next day on.</li>
              <li>You're ranked after a few sessions, and as long as you keep up at least half the pace you planned. The same score is the same rank.</li>
            </ul>
          </details>
        </div>
      </section>
      {shown && <PlayerCard entry={shown} lane={lane} theme={theme} achievements={participation.achievements} onClose={() => setShown(null)} />}
    </>
  );
}

interface CardProps {
  entry: LeaderboardEntry;
  lane: Lane;
  theme: EventTheme;
  /** For their titles. */
  achievements: Participation["achievements"];
  onClose: () => void;
}

/** What people in the event can see of each other. */
function PlayerCard({ entry, lane, theme, achievements, onClose }: CardProps) {
  const earned = achievements.filter(({ id }) => (entry.achievements as string[]).includes(id));
  return (
    <GameScreen theme={theme} title={entry.name} action="Back to the ranks" onClose={onClose} art={<AvatarArt look={entry.look} scene className="h-60" />}>
      <p className="mt-4 text-lg font-bold">
        {theme.stages[entry.stage - 1]?.name} · {theme.lanes[lane].name}
      </p>
      <dl className="mt-6 grid w-full grid-cols-3 gap-2">
        {[
          ["Rank", `#${entry.rank}`],
          ["Consistency", formatPercent(entry.percent)],
          ["Event XP", entry.xp.toLocaleString()],
        ].map(([term, value]) => (
          <div key={term} className="flex flex-col-reverse rounded-lg bg-dusk px-2 py-3">
            <dt className="mt-1 text-xs font-semibold sm:text-sm">{term}</dt>
            <dd className="font-game text-xl text-lime">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm">{describeScore(entry)}</p>
      {earned.length > 0 && <p className="mt-5 font-semibold">{earned.map(({ title }) => title).join(" · ")}</p>}
    </GameScreen>
  );
}
