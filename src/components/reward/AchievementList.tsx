import AchievementBadge from "./AchievementBadge";
import LoadError from "../dashboard/ui/LoadError";
import Panel from "../dashboard/ui/Panel";
import SectionHeading from "../dashboard/ui/SectionHeading";
import { useAchievements } from "../../hooks/useAchievements";
import { formatShortDate } from "../../utils/date";

export default function AchievementList() {
  const { achievements, error, refetch } = useAchievements();
  const earned = achievements?.filter(({ earnedOn }) => earnedOn).length ?? 0;
  return (
    <section>
      <SectionHeading title="Achievements" meta={earned > 0 && `${earned} earned`} />
      <Panel className="p-5 sm:p-6">
        {error ? (
          <LoadError title="We couldn't load your achievements" error={error} onRetry={refetch} />
        ) : !achievements ? (
          <p className="text-sm text-gray-600">Getting your achievements...</p>
        ) : (
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {achievements.map(({ id, title, condition, earnedOn, done, goal, theme }) => (
              <li key={id} className="flex items-start gap-3.5">
                <AchievementBadge id={id} theme={theme} earned={earnedOn !== null} />
                <div className="min-w-0">
                  <p className={`font-semibold ${earnedOn ? "text-gray-900" : "text-gray-600"}`}>{title}</p>
                  <p className="text-sm text-gray-600">{condition}</p>
                  {earnedOn ? (
                    <p className="mt-0.5 text-sm font-medium text-green-700">Earned {formatShortDate(earnedOn)}</p>
                  ) : (
                    <p className="mt-0.5 text-sm text-gray-500">{done && goal ? `${done} of ${goal} so far` : "Still ahead"}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </section>
  );
}
