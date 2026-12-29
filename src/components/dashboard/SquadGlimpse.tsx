import { Link } from "react-router-dom";

import SectionHeading from "./ui/SectionHeading";
import SquadFeed from "../squad/feed/SquadFeed";
import { useSquads } from "../../hooks/useSquads";

const MAX_SHOWN = 3;

/** The latest from other people, for users who joined a squad. Renders nothing for everyone else. */
export default function SquadGlimpse() {
  const { squads } = useSquads();
  const squad = squads.find((s) => s.activity.some((item) => !item.currentUser));
  if (!squad) return null;
  return (
    <section data-tour="squad">
      <SectionHeading
        title={squad.name}
        meta={
          <Link to="/squad" className="font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline">
            Open squad
          </Link>
        }
      />
      <SquadFeed squadId={squad.id} activities={squad.activity.filter((item) => !item.currentUser).slice(0, MAX_SHOWN)} />
    </section>
  );
}
