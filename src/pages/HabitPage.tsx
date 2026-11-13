import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import CreateHabitNavbar from "../components/createhabit/CreateHabitNavbar";
import GoalChat from "../components/createhabit/GoalChat";
import type { HabitDTO } from "../types";
import type { SuccessResponse } from "../types";
import api from "../api/axios";

const CreateHabitPage = () => {
  const navigate = useNavigate();
  const inFlight = useRef(false);

  // Returns true only when the API call succeeded. The chat keeps the conversation on failure.
  const handleGenerate = async (goalDescription: string): Promise<boolean> => {
    if (inFlight.current) return false;
    inFlight.current = true;

    try {
      await api.post<SuccessResponse<HabitDTO>>("/api/v1/habit/generate-habits", {
        rawGoalDescription: goalDescription,
      });
    } catch (error) {
      console.error("Failed to generate habit:", error);
      inFlight.current = false;
      return false;
    }

    // Success: straight to the dashboard (no intermediate plan or squad screens).
    toast.success("Your habit is ready.");
    navigate("/dashboard");
    return true;
  };

  return (
    <div className="min-h-dvh bg-canvas">
      <CreateHabitNavbar />

      <main className="mx-auto max-w-2xl px-5 py-10 sm:py-16">
        <h1 className="mb-6 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          What do you want to achieve?
        </h1>

        <GoalChat onConfirm={handleGenerate} />
      </main>
    </div>
  );
};

export default CreateHabitPage;
