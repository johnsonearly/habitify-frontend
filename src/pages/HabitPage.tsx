import { useState } from "react";
import { useNavigate } from "react-router-dom";

import CreateHabitNavbar from "../components/createhabit/CreateHabitNavbar";
import ProgressChecklist from "../components/createhabit/ProgressCheckList";
import SuggestionTags from "../components/createhabit/SuggestionTags";
import GeneratedPlansPanel from "../components/createhabit/GeneratedPlansPanel";
import type { HabitDTO } from "../types";
import type { SuccessResponse } from "../types";
import api from "../api/axios";

const suggestions = [
  "Wake up earlier",
  "Read more books",
  "Exercise daily",
  "Reduce screen time",
  "Journal every morning",
];

const CreateHabitPage = () => {
  const navigate = useNavigate();

  const [goal, setGoal] = useState("");
  const [generatedHabit, setGeneratedHabit] = useState<HabitDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const steps = [
    {
      title: "Your goal",
      completed: goal.length > 0,
    },
    {
      title: "Your habit plan",
      completed: generatedHabit !== null,
    },
    {
      title: "Meet your squad",
      completed: false,
    },
  ];

  const handleContinue = async () => {
    // If the habit has already been generated,
    // clicking the button takes the user to the next page.
    if (generatedHabit) {
      navigate(`/squad-match/${generatedHabit.groupId}`);
      return;
    }

    if (!goal.trim()) {
      setError("Please enter a goal first.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.post<SuccessResponse<HabitDTO>>(
        "/api/v1/habit/generate-habits",
        {
          rawGoalDescription: goal.trim(),
        }
      );

      setGeneratedHabit(response.data.data);
    } catch (error) {
      console.error("Failed to generate habit:", error);
      setError("Failed to generate your habit plan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <CreateHabitNavbar />

      <div className="mx-auto grid max-w-7xl gap-8 px-8 py-10 lg:grid-cols-3">

        {/* LEFT SIDE */}
        <div className="space-y-8 lg:col-span-2">

          <ProgressChecklist steps={steps} />

          {/* Goal Section */}
          <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">

            <h2 className="text-3xl font-bold tracking-tight text-gray-900">
              What do you want to achieve?
            </h2>

            <p className="mt-4 max-w-2xl leading-7 text-gray-600">
              Describe your goal in your own words.
              The more honest you are the better your squad match will be.
            </p>

            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="I want to become more consistent with reading every day..."
              className="mt-8 h-40 w-full rounded-3xl border border-gray-200 p-5 outline-none transition focus:border-green-500"
            />

            <SuggestionTags
              suggestions={suggestions}
              onSelect={(value) => setGoal(value)}
            />

            {error && (
              <p className="mt-4 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* ONE BUTTON */}
            <button
              onClick={handleContinue}
              disabled={loading}
              className="mt-8 h-14 cursor-pointer rounded-2xl bg-green-600 px-8 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Generating..."
                : generatedHabit
                  ? "Continue"
                  : "Generate Plan"}
            </button>

          </div>
        </div>

        {/* RIGHT SIDE */}
        <div>
          <GeneratedPlansPanel
            habit={generatedHabit}
            loading={loading}
          />
        </div>

      </div>
    </div>
  );
};

export default CreateHabitPage;