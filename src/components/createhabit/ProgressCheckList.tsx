import { Check } from "lucide-react";

interface Step {
  title: string;
  completed: boolean;
}

interface Props {
  steps: Step[];
}

const ProgressChecklist = ({ steps }: Props) => {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">

      <h3 className="mb-6 text-lg font-semibold text-gray-900">
        Progress
      </h3>

      <div className="space-y-5">
        {steps.map((step, index) => (
          <div
            key={index}
            className="flex items-center gap-4"
          >

            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                step.completed
                  ? "bg-green-500 text-white"
                  : "bg-gray-100 text-gray-400"
              }`}
            >
              {step.completed ? (
                <Check className="h-4 w-4" />
              ) : (
                index + 1
              )}
            </div>

            <p
              className={`font-medium ${
                step.completed
                  ? "text-gray-900"
                  : "text-gray-500"
              }`}
            >
              {step.title}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProgressChecklist;