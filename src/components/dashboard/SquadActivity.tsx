import { Users } from "lucide-react";
import SquadActivityItem from "./SquadActivityItem";
import type { SquadActivity } from "../../types/squad";

interface HabitOption {
  id: string;
  title: string;
}

interface Props {
  activities?: SquadActivity[];
  habits?: HabitOption[];
  selectedHabitId: string;
  onHabitChange: (habitId: string) => void;
}

export default function SquadActivity({
  activities = [],
  habits = [],
  selectedHabitId,
  onHabitChange,
}: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      {/* Header */}
      <div className="border-b border-gray-100 px-6 py-5">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-gray-500" />

          <h2 className="text-lg font-semibold text-gray-900">
            Squad Activity
          </h2>
        </div>

        <p className="mt-1 text-sm text-gray-500">
          Stay updated with your accountability group.
        </p>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Showing activity for
          </label>

          <select
            value={selectedHabitId}
            onChange={(e) => onHabitChange(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-100"
          >
            {habits.map((habit) => (
              <option
                key={habit.id}
                value={habit.id}
              >
                {habit.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Feed */}
      <div className="px-6">
        {activities.length > 0 ? (
          activities.map((activity) => (
            <SquadActivityItem
              key={activity.id}
              initials={activity.memberName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
              name={activity.memberName}
              action={activity.action}
              time={activity.createdAt}
            />
          ))
        ) : (
          <div className="py-12 text-center">
            <Users className="mx-auto h-10 w-10 text-gray-300" />

            <h3 className="mt-4 font-medium text-gray-800">
              No activity yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Nobody has checked in for this habit yet.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}