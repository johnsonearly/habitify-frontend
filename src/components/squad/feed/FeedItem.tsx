import FeedIcon from "./FeedIcon";
import type { FeedActivity } from "../../../types";

interface Props {
  activity: FeedActivity;
}

export default function FeedItem({
  activity,
}: Props) {
  return (
    <div className="flex justify-between gap-4 py-5 border-b border-neutral-700 last:border-b-0">
      <div className="flex gap-3">
        {/* Avatar */}
        <div
          className="
            h-10
            w-10
            rounded-full
            bg-emerald-100
            text-emerald-800
            font-semibold
            flex
            items-center
            justify-center
            shrink-0
          "
        >
          {activity.initials}
        </div>

        {/* Content */}
        <div>
          <p className=" leading-6">
            <span className="font-semibold">
              {activity.memberName}
            </span>{" "}
            {activity.title}
          </p>

          <p className="text-gray-400">
            {activity.subtitle}
          </p>

          <p className="text-sm text-gray-500 mt-1">
            {activity.time}
          </p>
        </div>
      </div>

      <FeedIcon type={activity.type} />
    </div>
  );
}