
import Leaderboard from "../../components/dashboard/Leaderboard";
import SquadFeed from "../../components/squad/feed/SquadFeed";
import SquadOverview from "../../components/squad/overview/SquadOverview";
import SquadCard from "../../components/squad/SquadCard";
import type {
  FeedActivity,
 HabitSquad,
 LeaderboardMember,
 SquadOverviewMember,
  
} from "../../types";

interface Props {
    squads : HabitSquad[]
    activities: FeedActivity[]
    member: SquadOverviewMember[]
    leaderboard: LeaderboardMember[]

}

export default function SquadPageContent({
  squads,
  activities,
  member,
  leaderboard,
}: Props) {
  if (!squads) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Top Squad Card */}
      <SquadCard squads={squads} />

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
        {/* Left Column */}
        <SquadFeed activities={activities} />

        {/* Right Column */}
        <div className="space-y-6">
          

          <Leaderboard members={leaderboard} />
          <SquadOverview
            members={member}
            habitName="Reading Squad"
          />
        </div>
      </div>
    </div>
  );
}