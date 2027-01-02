import type { ReactNode } from "react";
import { motion } from "framer-motion";

import Button from "./ui/Button";
import Panel from "./ui/Panel";
import { Link } from "react-router-dom";

import { themeOf } from "../event/themes";
import { buttonClass } from "./ui/buttonStyles";
import AchievementBadge from "../reward/AchievementBadge";
import { formatDay, todayIso } from "../../utils/date";
import { dismiss } from "../../utils/deviceNotes";
import type { FirstStep } from "../../utils/firstStep";
import { describeCue, midSentence } from "../../utils/plan";
import type { HabitDTO, LiveEvent, UserProfileDTO } from "../../types";

function Created({ habit }: { habit: HabitDTO }) {
  return (
    <>
      <p>
        {habit.plannedToday
          ? `“${habit.title}” is under Today, just below. Once you've done it, tap the circle next to it.`
          : `The first day of “${habit.title}” is ${habit.nextDate ? formatDay(habit.nextDate) : "coming up"}. It shows up under Today then. Until that day you'll find it in Habits.`}
      </p>
      {habit.cue && <p>Your cue is the moment itself: {midSentence(describeCue(habit.cue))}, that's when to start.</p>}
    </>
  );
}

function CheckedIn({ habit, user }: { habit: HabitDTO; user: UserProfileDTO }) {
  return (
    <>
      <p>
        It {habit.completedToday ? "counts toward your last 7 days" : "is recorded as the small version"} and earned you{" "}
        {user.xp} XP.{habit.nextDate && habit.nextDate !== todayIso() && ` Your next one is ${formatDay(habit.nextDate)}.`}
      </p>
      <p>If a day doesn't work out, nothing you've done is lost. Carry on with the next one.</p>
    </>
  );
}

interface Props {
  /** See firstStep. */
  step: FirstStep;
  user: UserProfileDTO;
  /** The event that is on, if any. */
  event: LiveEvent | null;
  onShowAround: () => void;
  onClose: () => void;
}

export default function FirstSteps({ step: { kind, habit }, user, event, onShowAround, onClose }: Props) {
  const created = kind === "first-habit";
  const theme = created && event && (event.status === "ACTIVE" || event.status === "REGISTRATION") ? themeOf(event.theme) : null;
  const joined = event?.participation?.status === "UNDER_WAY";

  const close = () => {
    dismiss(kind);
    onClose();
  };
  const body: ReactNode = created ? <Created habit={habit} /> : <CheckedIn habit={habit} user={user} />;

  return (
    <Panel className="p-5 sm:p-6">
      <div className="flex items-center gap-3.5">
        {!created && (
          <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ duration: 0.35, ease: "easeOut" }}>
            <AchievementBadge id="FIRST_STEP" earned />
          </motion.span>
        )}
        <h2 className="text-lg font-bold tracking-tight text-gray-900 [overflow-wrap:anywhere]">
          {theme ? "YOU'RE IN." : created ? "Your first habit is ready!" : "Your first step: done"}
        </h2>
      </div>
      <div className="mt-2 max-w-prose space-y-2 text-sm leading-relaxed text-gray-700">
        {theme && <p className="text-base font-semibold text-gray-900">Your journey starts now. Your first habit is ready!</p>}
        {body}
        {theme && event && (
          <p>
            {event.status === "REGISTRATION"
              ? `${event.name} starts ${formatDay(event.startsOn)}. ${joined ? "You're in, and your avatar is waiting there." : "Your habits build your avatar there. If you feel like it."}`
              : joined
              ? `You're in ${event.name} too, until ${formatDay(event.endsOn)}. Your first quests are waiting there.`
              : `${event.name} is on right now, until ${formatDay(event.endsOn)}: show up, and your avatar grows with you. If you feel like it.`}
          </p>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" onClick={close}>
          Got it
        </Button>
        {theme && event && (
          <Link to={`/events/${event.id}`} className={buttonClass("secondary", "sm")}>
            {joined ? (event.status === "ACTIVE" ? "To my quests" : "See my avatar") : `See ${event.name}`}
          </Link>
        )}
        {created && (
          <Button size="sm" className="border-transparent" onClick={onShowAround}>
            Show me around
          </Button>
        )}
      </div>
    </Panel>
  );
}
