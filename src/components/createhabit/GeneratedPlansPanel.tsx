import type { HabitDTO } from "../../types/habit";

interface GeneratedPlansPanelProps {
  habit: HabitDTO | null;
  loading: boolean;
}

const GeneratedPlansPanel = ({
  habit,
  loading,
}: GeneratedPlansPanelProps) => {
  if (loading) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900">
            Plans generated
          </h3>

          <p className="mt-2 text-gray-500">
            Your AI-generated habit roadmap is being created...
          </p>
        </div>

        <div className="animate-pulse space-y-4">
          <div className="h-40 rounded-3xl bg-gray-100" />
          <div className="h-24 rounded-2xl bg-gray-100" />
          <div className="h-24 rounded-2xl bg-gray-100" />
          <div className="h-24 rounded-2xl bg-gray-100" />
        </div>
      </div>
    );
  }

  if (!habit) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900">
            Plans generated
          </h3>

          <p className="mt-2 text-gray-500">
            Your AI-generated habit roadmap will appear here.
          </p>
        </div>

        <div className="flex min-h-64 items-center justify-center rounded-3xl border-2 border-dashed border-gray-200 bg-gray-50 p-6 text-center">
          <p className="max-w-xs text-gray-400">
            Describe your goal and we'll generate a personalized habit plan
            for you.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">

      <div className="mb-8">
        <h3 className="text-2xl font-bold text-gray-900">
          Plans generated
        </h3>

        <p className="mt-2 text-gray-500">
          Here's your AI-generated habit roadmap.
        </p>
      </div>

      {/* Main Habit */}
      <div className="rounded-3xl bg-green-600 p-6 text-white">

        <p className="text-sm text-green-100">
          Main Habit
        </p>

        <h4 className="mt-2 text-2xl font-bold">
          {habit.title}
        </h4>

        <p className="mt-3 text-green-100">
          {habit.description}
        </p>

        {habit.target && (
          <div className="mt-5 inline-flex rounded-xl bg-white/15 px-4 py-2 text-sm font-medium">
            Target: {habit.target}
          </div>
        )}
      </div>

      {/* Milestones */}
      <div className="mt-8">

        <h4 className="mb-4 text-lg font-bold text-gray-900">
          Milestones
        </h4>

        <div className="space-y-4">
          {habit.milestones?.map((milestone, index) => (
            <div
              key={`${milestone.phase}-${index}`}
              className="rounded-2xl border border-gray-100 bg-gray-50 p-5"
            >
              <div className="flex items-center justify-between">
                <p className="font-medium text-gray-900">
                  Milestone {index + 1}
                </p>

                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  Phase {milestone.phase}
                </span>
              </div>

              <p className="mt-2 font-medium text-gray-800">
                {milestone.title}
              </p>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                {milestone.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default GeneratedPlansPanel;