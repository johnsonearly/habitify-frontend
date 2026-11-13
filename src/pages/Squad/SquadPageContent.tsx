import Leaderboard from "../../components/dashboard/Leaderboard";
import PageHeader from "../../components/dashboard/ui/PageHeader";
import SquadFeed from "../../components/squad/feed/SquadFeed";
import SquadOverview from "../../components/squad/overview/SquadOverview";
import SquadCard from "../../components/squad/SquadCard";
import type { FeedActivity, HabitSquad, LeaderboardMember, SquadOverviewMember } from "../../types";

interface Props {
  squads: HabitSquad[];
  activities: FeedActivity[];
  member: SquadOverviewMember[];
  leaderboard: LeaderboardMember[];
}

export default function SquadPageContent({ squads, activities, member, leaderboard }: Props) {
  if (!squads) {
    return <p className="text-base text-gray-600">Finding your squad...</p>;
  }

  return (
    <div className="space-y-12">
      <PageHeader title="Your squad" subtitle="The people who've got your back." />

      <SquadCard squads={squads} />

      <div className="grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SquadFeed activities={activities} />
        </div>

        <div className="space-y-12 lg:col-span-2">
          <Leaderboard members={leaderboard} />
          <SquadOverview members={member} habitName="Reading Squad" />
        </div>
      </div>
    </div>
  );
}
