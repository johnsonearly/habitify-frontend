import ProfileHeader from "../../components/profile/ProfileHeader";
import Panel from "../../components/dashboard/ui/Panel";
import SectionHeading from "../../components/dashboard/ui/SectionHeading";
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
    streak: 14
  },
  {
    title: "Morning exercise",
    currentDay: 22,
    totalDays: 45,
    phase: 2,
    streak: 7
  },
  {
    title: "Content creation",
    currentDay: 5,
    totalDays: 30,
    phase: 1,
    streak: 5
  },
  {
    title: "No phone after 10pm",
    currentDay: 9,
    totalDays: 30,
    phase: 1,
    streak: 3
  },
];

export default function ProfilePage() {
  return (
    <div className="space-y-12">
      <ProfileHeader
        name={profile.name}
        memberSince={profile.memberSince}
        level={profile.level}
        title={profile.title}
        currentXP={profile.currentXP}
        nextLevelXP={profile.nextLevelXP}
        onEditProfile={() => console.log("Edit Profile")}
      />

      <Panel>
        <dl className="grid grid-cols-3 divide-x divide-gray-100">
          {stats.map((stat) => (
            <div key={stat.id} className="px-4 py-5 text-center sm:px-6 sm:text-left">
              <dd className="text-2xl font-extrabold tabular-nums tracking-tight text-gray-900">{stat.value}</dd>
              <dt className="mt-0.5 text-sm text-gray-600">{stat.title}</dt>
            </div>
          ))}
        </dl>
      </Panel>

      <div className="grid gap-12 lg:grid-cols-5">
        <section className="lg:col-span-2">
          <SectionHeading title="About" />
          <p className="text-base leading-relaxed text-gray-600">{profile.bio}</p>
        </section>

        <section className="lg:col-span-3">
          <SectionHeading title="Current habits" />
          <Panel>
            <ul className="divide-y divide-gray-100">
              {habits.map((habit) => (
                <HabitProgressItem key={habit.title} {...habit} />
              ))}
            </ul>
          </Panel>
        </section>
      </div>
    </div>
  );
}
