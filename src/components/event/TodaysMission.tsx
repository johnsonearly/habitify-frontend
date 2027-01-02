import { Link } from "react-router-dom";

import Mission from "./Mission";
import { gameLink } from "./gameStyles";
import type { GameProps } from "./Game";
import LoadError from "../dashboard/ui/LoadError";

/** Today's habits that count here. It's the same check-in as on the dashboard. */
export default function TodaysMission({ theme, today, loading, error, refetch, actions, onCheckIn }: GameProps) {
  if (error) {
    return (
      <div className="rounded-xl bg-white">
        <LoadError title="We couldn't load today's habits" error={error} onRetry={refetch} />
      </div>
    );
  }
  if (loading) return <p className="text-lg font-semibold">Getting your mission...</p>;
  if (today.length === 0) {
    return (
      <div className="max-w-xl">
        <p className="font-game text-xl uppercase">{theme.restDay.title}</p>
        <p className="mt-2 text-lg leading-relaxed">{theme.restDay.text}</p>
        <Link to="/habits" className={`mt-4 inline-block ${gameLink}`}>
          See what's coming up
        </Link>
      </div>
    );
  }
  return (
    <div>
      <h3 className="mb-3 text-lg font-bold">{today.length === 1 ? "Your habit" : "Your habits"} for today</h3>
      <ul className="space-y-3">
        {today.map((habit) => (
          <Mission key={habit.habitId} habit={habit} actions={actions} onCheckIn={onCheckIn} />
        ))}
      </ul>
      <p className="mt-4 text-sm leading-relaxed">
        Need to move or skip one?{" "}
        <Link to="/dashboard" className={gameLink}>
          Do that on your dashboard
        </Link>
      </p>
    </div>
  );
}
