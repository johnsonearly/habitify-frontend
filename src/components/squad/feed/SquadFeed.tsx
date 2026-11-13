import { MessageCircleHeart } from "lucide-react";

import SquadActivityItem from "../../dashboard/SquadActivityItem";
import EmptyState from "../../dashboard/ui/EmptyState";
import SectionHeading from "../../dashboard/ui/SectionHeading";
import type { FeedActivity } from "../../../types";

interface Props {
  activities: FeedActivity[];
}

export default function SquadFeed({ activities }: Props) {
  return (
    <section>
      <SectionHeading title="Recent activity" />

      {activities.length > 0 ? (
        <ul className="divide-y divide-gray-200/70">
          {activities.map((activity) => (
            <SquadActivityItem
              key={activity.id}
              initials={activity.initials}
              name={activity.memberName}
              isCurrentUser={activity.memberName === "You"}
              action={activity.title}
              detail={activity.subtitle || undefined}
              time={activity.time}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={MessageCircleHeart}
          title="Nothing to report yet"
          description="Check-ins and milestones from your squad will show up here."
        />
      )}
    </section>
  );
}
