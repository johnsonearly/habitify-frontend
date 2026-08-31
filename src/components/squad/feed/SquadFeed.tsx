import FeedItem from "./FeedItem";
import type { FeedActivity} from "../../../types";


interface Props {
  activities: FeedActivity[],
  
}

export default function SquadFeed({
  activities
}: Props) {
  return (
    <div className="rounded-2xl  p-6">
      <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-5">
        Squad Feed
      </h2>

      <div>
        {activities.map((activity) => (
          <FeedItem
            key={activity.id}
            activity={activity}
          />
        ))}
       
      </div>
     
    </div>
  );
}