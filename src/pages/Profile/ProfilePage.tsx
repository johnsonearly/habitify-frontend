import ProfileHeader from "../../components/profile/ProfileHeader";
import StatCard from "../../components/dashboard/StatCard";
import HabitProgressItem from "../../components/habit/HabitProgressitem";
const profile = {
  name: "Johnson Ojo",
  memberSince: "March 2025",
  level: 4,
  title: "Habit Builder",
  currentXP: 275,
  nextLevelXP: 400,
  bio: "Building better habits one day at a time. Focused on reading, fitness, and consistency. Backend developer by day.",
};

const stats = [
  {
    id: 1,
    title: "Active Habits",
    value: 3,
  },
  {
    id: 2,
    title: "Checked In Today",
    value: 2,
  },
  {
    id: 3,
    title: "Total Points",
    value: 100,
  },
];
const habits = [
  {
    title: "Daily reading",
    currentDay: 14,
    totalDays: 90,
    phase: 1,
    streak: 14,
    color: "#22C55E",
  },
  {
    title: "Morning exercise",
    currentDay: 22,
    totalDays: 45,
    phase: 2,
    streak: 7,
    color: "#8B5CF6",
  },
  {
    title: "Content creation",
    currentDay: 5,
    totalDays: 30,
    phase: 1,
    streak: 5,
    color: "#F59E0B",
  },
  {
    title: "No phone after 10pm",
    currentDay: 9,
    totalDays: 30,
    phase: 1,
    streak: 3,
    color: "#3B82F6",
  },
];

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 p-6">
      <ProfileHeader
        name={profile.name}
        memberSince={profile.memberSince}
        level={profile.level}
        title={profile.title}
        currentXP={profile.currentXP}
        nextLevelXP={profile.nextLevelXP}
        onEditProfile={() => console.log("Edit Profile")}
      />

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-gray-900">
              About
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              A quick overview of your habit journey.
            </p>

            <p className="mt-5 leading-7 text-gray-600">
              {profile.bio}
            </p>
          </section>

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {stats.map((stat) => (
              <StatCard
                key={stat.id}
                title={stat.title}
                value={stat.value}
              />
            ))}
          </section>
        </aside>

        {/* Right Column */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Current Habits
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Stay consistent and keep your streaks alive.
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {habits.map((habit) => (
              <HabitProgressItem key={habit.title} {...habit} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}