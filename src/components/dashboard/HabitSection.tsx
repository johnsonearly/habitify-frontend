import HabitCard from "../habit/HabitCard";
import type { Habit } from "../../types/habit";

interface Props {
  habits: Habit[];
  onCheckIn: (id: string) => void;
}
export default function HabitSection({
  habits,
  onCheckIn,
}: Props) {
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          Today's Habits
        </h2>

        <span className="text-sm text-gray-500">
          {habits.length} Habits
        </span>
      </div>
      <div className="grid gap-6"style={{gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",}}
>
          {habits.slice(0, 4).map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onCheckIn={onCheckIn}
            />
          ))}
        </div>
    </section>
  );
}