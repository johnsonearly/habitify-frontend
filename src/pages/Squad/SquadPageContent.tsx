import { Link } from "react-router-dom";
import { Users } from "lucide-react";

import EmptyState from "../../components/dashboard/ui/EmptyState";
import LoadError from "../../components/dashboard/ui/LoadError";
import MoreInfo from "../../components/dashboard/ui/MoreInfo";
import PageHeader from "../../components/dashboard/ui/PageHeader";
import Panel from "../../components/dashboard/ui/Panel";
import SectionHeading from "../../components/dashboard/ui/SectionHeading";
import { buttonClass } from "../../components/dashboard/ui/buttonStyles";
import JoinSquad from "../../components/squad/JoinSquad";
import SquadCard from "../../components/squad/SquadCard";
import SquadFeed from "../../components/squad/feed/SquadFeed";
import type { ApiError } from "../../api/errors";
import type { HabitDTO, Squad } from "../../types";

interface Props {
  squads: Squad[];
  habits: HabitDTO[];
  isLoading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  initialHabitId: string | null;
  initialCode: string;
}

export default function SquadPageContent({ squads, habits, isLoading, error, onRetry, initialHabitId, initialCode }: Props) {
  const soloHabits = habits.filter((habit) => !squads.some((squad) => squad.habitId === habit.habitId));

  const renderBody = () => {
    if (isLoading) return <p className="text-base text-gray-600">Finding your squad...</p>;
    if (error) {
      return (
        <Panel>
          <LoadError title="We couldn't load your squad" error={error} onRetry={onRetry} />
        </Panel>
      );
    }
    if (habits.length === 0 && squads.length === 0) {
      return (
        <Panel>
          <EmptyState
            icon={Users}
            title="Start with a habit"
            description="Once you have one, you can keep it to yourself or share it with a few people."
            action={
              <Link to="/create-habit" className={buttonClass("primary")}>
                Plan a habit
              </Link>
            }
          />
        </Panel>
      );
    }
    return (
      <>
        {squads.map((squad) => (
          <div key={squad.id} className="grid gap-10 lg:grid-cols-5">
            <div className={squad.activity.length > 0 ? "min-w-0 lg:col-span-3" : "min-w-0 lg:col-span-5"}>
              <SquadCard squad={squad} />
            </div>
            {squad.activity.length > 0 && (
              <section className="min-w-0 lg:col-span-2">
                <SectionHeading title="This past week" />
                <SquadFeed squadId={squad.id} activities={squad.activity} />
              </section>
            )}
          </div>
        ))}
        {soloHabits.length > 0 && (
          <JoinSquad habits={soloHabits} initialHabitId={initialHabitId} initialCode={initialCode} />
        )}
      </>
    );
  };

  return (
    <div className="space-y-12">
      <PageHeader
        title="Your squad"
        subtitle={
          squads.length > 0 ? "The people who've got your back." : "Entirely optional. Everything else works without one."
        }
      />
      <MoreInfo question="How do squads work?" className="-mt-6">
        A squad is about support, not pressure. Cheer when someone checks in, take part at a pace that works for you, and
        leave whenever you like. People only see what you choose to share.
      </MoreInfo>
      {renderBody()}
    </div>
  );
}
