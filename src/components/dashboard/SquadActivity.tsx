import { MessageCircleHeart } from "lucide-react";

import SquadActivityItem from "./SquadActivityItem";
import EmptyState from "./ui/EmptyState";
import SectionHeading from "./ui/SectionHeading";
import Select from "./ui/Select";
import type { SquadActivity as SquadActivityType } from "../../types/squad";

interface HabitOption {
  id: string;
  title: string;
}

interface Props {
  activities?: SquadActivityType[];
  habits?: HabitOption[];
  selectedHabitId: string;
  onHabitChange: (habitId: string) => void;
}

const toInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function SquadActivity({ activities = [], habits = [], selectedHabitId, onHabitChange }: Props) {
  return (
    <section>
      <SectionHeading
        title="What your squad's up to"
        meta={
          habits.length > 1 && (
            <Select
              ariaLabel="Show activity for"
              align="end"
              value={selectedHabitId}
              onChange={onHabitChange}
              options={habits.map((habit) => ({ value: habit.id, label: habit.title }))}
            />
          )
        }
      />

      {activities.length > 0 ? (
        <ul className="divide-y divide-gray-200/70">
          {activities.map((activity) => (
            <SquadActivityItem
              key={activity.id}
              initials={toInitials(activity.memberName)}
              name={activity.memberName}
              action={activity.action}
              time={activity.createdAt}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={MessageCircleHeart}
          title="Nothing to report yet"
          description="Your next check-in could get things moving. When your squad checks in, you'll see it here."
        />
      )}
    </section>
  );
}
