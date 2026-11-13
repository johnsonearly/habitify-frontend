import { Link } from "react-router-dom";
import { Sprout } from "lucide-react";

import DailyProgress from "./DailyProgress";
import EmptyState from "./ui/EmptyState";
import Panel from "./ui/Panel";
import SectionHeading from "./ui/SectionHeading";
import { buttonClass } from "./ui/buttonStyles";
import HabitRow from "../habit/HabitRow";
import type { Habit } from "../../types";

interface Props {
  habits: Habit[];
  onCheckIn: (id: string) => void;
  heading?: string;
}

export default function HabitSection({ habits, onCheckIn, heading = "Today" }: Props) {
  const done = habits.filter((habit) => habit.completedToday).length;

  return (
    <section>
      <SectionHeading title={heading} meta={habits.length > 0 && `${done} of ${habits.length} done`} />

      {habits.length > 0 && (
        <div className="mb-4">
          <DailyProgress done={done} total={habits.length} />
        </div>
      )}

      <Panel>
        {habits.length > 0 ? (
          <ul className="divide-y divide-gray-100">
            {habits.map((habit) => (
              <HabitRow key={habit.id} habit={habit} onCheckIn={onCheckIn} />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={Sprout}
            title="Let's start with one small win"
            description="Pick something you can do in five minutes. We'll turn it into a habit and find people doing the same."
            action={
              <Link to="/create-habit" className={buttonClass("primary")}>
                Set my first goal
              </Link>
            }
          />
        )}
      </Panel>
    </section>
  );
}
