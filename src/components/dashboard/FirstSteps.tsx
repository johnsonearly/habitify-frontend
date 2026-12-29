import type { ReactNode } from "react";

import Button from "./ui/Button";
import Panel from "./ui/Panel";
import { formatDay, todayIso } from "../../utils/date";
import { dismiss } from "../../utils/deviceNotes";
import type { FirstStep } from "../../utils/firstStep";
import { describeCue, describeSchedule, midSentence } from "../../utils/plan";
import type { HabitDTO, UserProfileDTO } from "../../types";

function Created({ habit }: { habit: HabitDTO }) {
  return (
    <>
      <p>
        {habit.plannedToday
          ? "It's under Today, just below. Once you've done it, tap the circle next to it."
          : `Its first day is ${habit.nextDate ? formatDay(habit.nextDate) : "coming up"}. It shows up under Today then. Until that day you'll find it in Habits.`}
      </p>
      <p>
        {habit.cue
          ? `Your cue is the moment itself: ${midSentence(describeCue(habit.cue))}, that's when to start.`
          : `You planned it for ${describeSchedule(habit).replace(/^(Every|Week)/, midSentence)}. If you forget, try tying it to something you already do.`}
      </p>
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
  onShowAround: () => void;
  onClose: () => void;
}

export default function FirstSteps({ step: { kind, habit }, user, onShowAround, onClose }: Props) {
  const created = kind === "first-habit";

  const close = () => {
    dismiss(kind);
    onClose();
  };
  const body: ReactNode = created ? <Created habit={habit} /> : <CheckedIn habit={habit} user={user} />;

  return (
    <Panel className="p-5 sm:p-6">
      <h2 className="text-lg font-bold tracking-tight text-gray-900 [overflow-wrap:anywhere]">
        {created ? `“${habit.title}” is on your list` : "Your first check-in is saved"}
      </h2>
      <div className="mt-2 max-w-prose space-y-2 text-sm leading-relaxed text-gray-700">{body}</div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" onClick={close}>
          Got it
        </Button>
        {created && (
          <Button size="sm" className="border-transparent" onClick={onShowAround}>
            Show me around
          </Button>
        )}
      </div>
    </Panel>
  );
}
