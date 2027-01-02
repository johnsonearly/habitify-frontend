import { Link } from "react-router-dom";

import LoadError from "../../components/dashboard/ui/LoadError";
import Panel from "../../components/dashboard/ui/Panel";
import SectionHeading from "../../components/dashboard/ui/SectionHeading";
import EventKeepsake from "../../components/event/EventKeepsake";
import ProfileHeader from "../../components/profile/ProfileHeader";
import AchievementList from "../../components/reward/AchievementList";
import WeeklyChart from "../../components/progress/WeeklyChart";
import { useHabits } from "../../hooks/useHabits";
import { useLiveEvents } from "../../hooks/useLiveEvents";
import { useStats } from "../../hooks/useStats";
import { useUser } from "../../hooks/useUser";

export default function ProfilePage() {
  const user = useUser();
  const stats = useStats();
  const { habits } = useHabits();
  const { events } = useLiveEvents();

  const error = user.error ?? stats.error;
  if (error) {
    const retry = () => {
      void user.refetch();
      void stats.refetch();
    };
    return (
      <Panel>
        <LoadError title="We couldn't load your profile" error={error} onRetry={retry} />
      </Panel>
    );
  }
  if (!user.user || !stats.stats) return <p className="text-base text-gray-600">Getting your profile...</p>;

  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <ProfileHeader user={user.user} />
        {events.map((event) => event.participation && <EventKeepsake key={event.id} event={event} participation={event.participation} />)}
      </div>

      <AchievementList />

      <section>
        <SectionHeading title="All your habits, week by week" meta="Done out of planned" />
        <Panel className="p-5 sm:p-6">
          <WeeklyChart weeks={stats.stats.weeks} />
        </Panel>
      </section>

      {habits.length > 0 && (
        <section>
          <SectionHeading title="Current habits" meta="Last 30 days" />
          <Panel>
            <ul className="divide-y divide-gray-100">
              {habits.map((habit) => (
                <li key={habit.habitId} className="flex items-baseline justify-between gap-4 px-4 py-4 sm:px-6">
                  <Link
                    to={`/habits/${habit.habitId}`}
                    className="min-w-0 truncate font-semibold text-gray-900 hover:text-green-700"
                  >
                    {habit.title}
                  </Link>
                  <span className="shrink-0 text-sm text-gray-600">
                    {habit.last30Days.planned > 0
                      ? `${habit.last30Days.completed} of ${habit.last30Days.planned} planned`
                      : "Just started"}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </section>
      )}
    </div>
  );
}
