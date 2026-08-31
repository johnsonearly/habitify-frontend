import { Flame } from "lucide-react";

interface Props {
  streak: number;
}

const StreakCard = ({ streak }: Props) => {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">

      <div className="flex items-center justify-between">

        <div>
          <p className="text-sm text-gray-500">
            Current Streak
          </p>

          <h3 className="mt-2 text-4xl font-bold text-gray-900">
            {streak} days
          </h3>
        </div>

        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100">
          <Flame className="h-7 w-7 text-orange-600" />
        </div>
      </div>
    </div>
  );
};

export default StreakCard;