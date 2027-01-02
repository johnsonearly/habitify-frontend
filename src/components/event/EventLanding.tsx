import { useEffect, useMemo, useState, type ReactNode } from "react";

import Art from "./Art";
import AvatarArt from "./AvatarArt";
import Countdown from "./Countdown";
import Evolution from "./Evolution";
import Host from "./Host";
import NightSky from "./NightSky";
import { STAGE_LOOKS } from "./art/avatar";
import { gameButton, gameLink, onBright } from "./gameStyles";
import type { EventTheme } from "./themes";
import { countVisit } from "../../api/services/events.service";
import { useEntrance } from "../../hooks/useEntrance";
import Footer from "../FooterSection";
import Navbar from "../Navbar";
import TransitionLink from "../../layout/TransitionLink";
import { rememberEvent } from "../../utils/eventIntent";
import { describeDates, momentLabel, nextMoment, usualStageGoals, usualTarget } from "../../utils/events";
import { isSignedIn } from "../../utils/session";
import type { AvatarLook, LiveEvent } from "../../types";

/** Made up, and it says so. */
const EXAMPLE: { name: string; stage: number; percent: number; look: AvatarLook }[] = [
  { name: "Player 1", stage: 3, percent: 96, look: { SKIN: "SKIN_5", HAIR: "HAIR_AFRO", HAIR_COLOR: "COLOR_BLACK" } },
  { name: "Player 2", stage: 2, percent: 91, look: { BODY: "BODY_FEMALE", SKIN: "SKIN_2", HAIR: "HAIR_LONG", HAIR_COLOR: "COLOR_COPPER" } },
  { name: "Player 3", stage: 2, percent: 88, look: { BODY: "BODY_FEMALE", SKIN: "SKIN_4", HAIR: "HAIR_SCARF", HAIR_COLOR: "COLOR_BLUE" } },
];

interface Props {
  event: LiveEvent;
  theme: EventTheme;
  onChanged: () => void;
}

/** The homepage while an event is coming or on. Before and after that it's the usual one (see HomePage). */
export default function EventLanding({ event, theme, onChanged }: Props) {
  const { name, days } = event;
  const upcoming = event.status === "UPCOMING";
  const registration = event.status === "REGISTRATION";
  const signedIn = isSignedIn();
  const moment = nextMoment(event);
  const { isPlaying, canPlay, skip, replay, round } = useEntrance(event.id);
  const world = useMemo(() => theme.art.world(false), [theme]);
  const lines = theme.host.welcome;
  const [line, setLine] = useState(0);

  useEffect(() => countVisit(event.id, "LANDING"), [event.id]);

  const way = (
    <>
      <TransitionLink
        to={signedIn ? `/events/${event.id}` : "/create-habit"}
        onClickCapture={() => !signedIn && !upcoming && rememberEvent(event.id)}
        className={gameButton("lime", "lg")}
      >
        {upcoming ? "Get ready" : registration ? "Save my spot" : `Enter ${name}`}
      </TransitionLink>
      {!signedIn && (
        <p className="mt-5">
          Already on SquadUp?{" "}
          <TransitionLink to="/signin" onClickCapture={() => !upcoming && rememberEvent(event.id)} className={gameLink}>
            Sign in
          </TransitionLink>
        </p>
      )}
    </>
  );

  return (
    <div className={`${theme.className} bg-white text-night`}>
      <Navbar />
      <main>
        <section className="relative overflow-x-clip bg-night text-white">
          <NightSky />
          <div key={round} className={`relative mx-auto grid max-w-7xl items-center gap-x-6 gap-y-4 px-6 pb-16 pt-4 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1fr_1.1fr] lg:py-10 ${isPlaying ? "entrance" : ""}`}>
            <div>
              <div className="entrance-shake">
                <p className="flex flex-wrap gap-x-[0.35em] font-game text-[clamp(1.5rem,7.4vw,2.75rem)] uppercase leading-none text-lime">
                  {theme.cheer.split(" ").map((word, i) => (
                    <span key={i} className="entrance-word inline-block" style={{ "--i": i } as React.CSSProperties}>
                      {word}{" "}
                    </span>
                  ))}
                </p>
                <h1 className="entrance-title game-title mt-3 origin-left text-[clamp(2.6rem,14.2vw,8rem)] text-sun [--edge:#a85d00] lg:text-[clamp(4rem,8vw,8rem)]">{name}</h1>
                <p className="entrance-live mt-4 flex items-center gap-2.5 font-game text-lg uppercase sm:text-2xl">
                  {event.status === "ACTIVE" && <span className="rounded-md bg-coral px-2 py-1 text-sm leading-none text-night sm:text-base">Live</span>}
                  {upcoming ? theme.soon : registration ? theme.doorsOpen : theme.live}
                </p>
              </div>
              <Host
                theme={theme}
                mood={line === 0 ? "waving" : "ready"}
                tapLabel={`Tap ${theme.host.name} to hear more`}
                onTap={() => setLine((n) => (n + 1) % lines.length)}
                className="mt-5"
              >
                <p aria-live="polite" className="text-lg font-bold leading-snug sm:text-xl">
                  {lines[line]}
                </p>
              </Host>
              <div className="mt-6">{way}</div>
              {moment && (
                <div className="mt-7">
                  <Countdown to={moment} label={momentLabel(event.status)} onZero={onChanged} />
                </div>
              )}
              <p className="mt-6 max-w-lg text-lg leading-relaxed">
                Your habits build your avatar. Your consistency builds your character. {days} days, one habit of your own, and a town full of people showing up.
              </p>
              <p className="mt-3 flex flex-wrap gap-x-7">
                <a href="#squadup" className={gameLink}>
                  What is SquadUp?
                </a>
                {canPlay && !isPlaying && (
                  <button
                    type="button"
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: "instant" });
                      replay();
                    }}
                    className={`cursor-pointer ${gameLink}`}>
                    Replay the intro
                  </button>
                )}
              </p>
            </div>
            <div className="entrance-shake max-lg:order-first">
              <div className="entrance-world">
                <Art parts={world} label={theme.art.worldAlt} className="w-full max-lg:max-h-[25svh]" />
              </div>
            </div>
          </div>
          {isPlaying && (
            <button
              type="button"
              autoFocus={round > 1}
              onClick={skip}
              className="absolute right-4 top-3 min-h-11 cursor-pointer rounded-lg bg-dusk px-4 font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Skip the intro
            </button>
          )}
        </section>

        <Band className={`bg-sun ${onBright}`} edge="var(--event-night)" title="Your habits build your avatar.">
          <p className="-mt-4 mb-10 max-w-xl text-lg leading-relaxed sm:text-xl">
            You start as a {theme.stages[0].name.toLowerCase()}. Every day you show up for your own habit, your character grows. Miss a day, and you keep everything
            you have.
          </p>
          <Evolution theme={theme} goals={usualStageGoals(days)} />
        </Band>

        <Band className={`bg-sky ${onBright}`} edge="var(--event-sun)" title="Choose your lane.">
          <div className="grid grid-cols-1 items-start gap-x-14 gap-y-12 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <ul className="divide-y-4 divide-dashed divide-night/25">
                {Object.entries(theme.lanes).map(([id, lane]) => (
                  <li key={id} className="py-3.5 first:pt-0">
                    <h3 className="font-game text-xl uppercase leading-tight sm:text-2xl">{lane.name}</h3>
                    <p className="mt-0.5 text-lg">{lane.text}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-6 max-w-lg text-lg font-semibold">
                You're ranked by how much of your own plan you do. Three times a week or every day: everyone can reach 100%.
              </p>
            </div>
            <figure className="rounded-xl bg-night p-4 text-white sm:p-7">
              <ol className="space-y-2.5">
                {EXAMPLE.map(({ name, stage, percent, look }, i) => (
                  <li key={name} className="flex items-center gap-4 rounded-lg bg-dusk px-4 py-2.5">
                    <span className="w-7 font-game text-2xl text-sun">{i + 1}</span>
                    <AvatarArt look={{ ...STAGE_LOOKS[stage], ...look }} still className="h-20 w-14 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{name}</span>
                      <span className="block text-sm">{theme.stages[stage].name}</span>
                    </span>
                    <span className="font-game text-xl text-lime">{percent}%</span>
                  </li>
                ))}
              </ol>
              <figcaption className="mt-4 text-sm text-white/85">An example of a leaderboard. Only people who join are on the real one, and your name is only shown if you want that.</figcaption>
            </figure>
          </div>
        </Band>

        <Band id="how-it-works" className="bg-dusk text-white" edge="var(--event-sky)" title={`${days} days. Real progress.`}>
          <ol className="grid gap-12 md:grid-cols-3 md:gap-8">
            <Step number={1} title="Bring one habit" art={theme.art.gate()}>
              Reading, the gym, that exam, your business. One you have, or a new one in about 30 seconds.
            </Step>
            <Step number={2} title="Show up, your way" art={theme.art.plot("lit", 0)}>
              Daily quests, a weekly one, and a house that lights up for every day you show up. A small version counts.
            </Step>
            <Step number={3} title={`Reach ${usualTarget(days)} days`} art={theme.art.trophy(true)}>
              It runs from {describeDates(event)}, and it doesn't take a perfect month. Join late and your goal fits the days that are left.
            </Step>
          </ol>
        </Band>

        <Band className={`bg-coral ${onBright}`} edge="var(--event-dusk)" title="The rewards">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.4fr]">
            <AvatarArt look={{ ...STAGE_LOOKS[4], BODY: "BODY_FEMALE", SKIN: "SKIN_5", HAIR: "HAIR_BRAIDS" }} mood="cheering" scene className="mx-auto h-72 w-full sm:h-96" />
            <ul className="divide-y-4 divide-dashed divide-night/25">
              <Prize title="New looks">Jackets, shoes, poses and places for your avatar, all earned and never sold.</Prize>
              <Prize title="Achievements">From your first quest to a whole month. One is just for coming back after a missed day.</Prize>
              <Prize title={`The ${name} badge`}>It stays on your profile when the event is over.</Prize>
              <Prize title="XP">Up to +{Math.max(...event.quests.map(({ xp }) => xp), 0)} for one quest. It counts for your SquadUp level, too.</Prize>
              <Prize title="A card to post">Your avatar, your days and your stage. Never your habits.</Prize>
            </ul>
          </div>
        </Band>

        {/* SquadUp itself, in its own voice and colours */}
        <section id="squadup" className="scroll-mt-16 bg-white px-6 py-20 text-gray-900 md:py-28">
          <div className="mx-auto max-w-7xl">
            <h2 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
              The event ends. <span className="text-green-600">You keep showing up.</span>
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-gray-600">
              SquadUp is where your habits live the rest of the year. Starting is easy, and keeping going is the hard part, so it's built for
              real life and not for perfect weeks.
            </p>
            <dl className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-3">
              <Purpose term="A plan that fits">Your days, your time, and a small version for the difficult ones.</Purpose>
              <Purpose term="Missing isn't failing">Pick it back up, move it or make it easier. Nothing you did is lost.</Purpose>
              <Purpose term="A squad, if you want">Encouragement from a few people. No rankings there.</Purpose>
            </dl>
            <TransitionLink to="/explore" className="mt-10 inline-block font-semibold underline underline-offset-4 hover:text-green-700">
              Explore a sample dashboard
            </TransitionLink>
          </div>
        </section>

        <section className={`bg-grass text-night ${onBright}`}>
          <div aria-hidden="true" className="game-edge [--edge:#ffffff]" />
          <div className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-20 pt-10 text-center">
            <Art parts={theme.art.crowd()} className="w-64 sm:w-80" />
            <h2 className="mt-6 font-game text-4xl uppercase leading-none sm:text-6xl">{theme.story.title}</h2>
            <p className="mb-9 mt-5 max-w-lg text-lg">{theme.story.lines.join(" ")}</p>
            {way}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Band({ id, title, className, edge, children }: { id?: string; title: string; className: string; edge: string; children: ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-16 ${className}`}>
      <div aria-hidden="true" className="game-edge" style={{ "--edge": edge } as React.CSSProperties} />
      <div className="mx-auto max-w-7xl px-6 pb-20 pt-12 sm:pb-24 sm:pt-16">
        <h2 className="mb-10 font-game text-4xl uppercase leading-none sm:text-6xl">{title}</h2>
        {children}
      </div>
    </section>
  );
}

const Step = ({ number, title, art, children }: { number: number; title: string; art: Parameters<typeof Art>[0]["parts"]; children: ReactNode }) => (
  <li>
    <Art parts={art} className="h-44" />
    <h3 className="mt-6 font-game text-2xl uppercase leading-tight">
      <span className="text-sun">{number}.</span> {title}
    </h3>
    <p className="mt-2 max-w-sm text-lg leading-relaxed">{children}</p>
  </li>
);

const Prize = ({ title, children }: { title: string; children: ReactNode }) => (
  <li className="py-4">
    <h3 className="font-game text-xl uppercase leading-tight sm:text-2xl">{title}</h3>
    <p className="mt-0.5 text-lg">{children}</p>
  </li>
);

const Purpose = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="border-t-2 border-green-600 pt-4">
    <dt className="text-lg font-bold">{term}</dt>
    <dd className="mt-1 leading-relaxed text-gray-600">{children}</dd>
  </div>
);
