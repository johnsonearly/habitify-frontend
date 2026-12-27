import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import CreateHabitFlow from "../components/createhabit/CreateHabitFlow";
import CreateHabitNavbar from "../components/createhabit/CreateHabitNavbar";
import { useCreateHabit } from "../hooks/useSaveHabit";
import { useHabits } from "../hooks/useHabits";
import { clearStarterHabit } from "../utils/starterHabit";
import type { HabitPlan } from "../types";

const CreateHabitPage = () => {
  const navigate = useNavigate();
  const { habits } = useHabits();
  const { create, isSaving, error, clearError } = useCreateHabit();

  const handleSave = async (plan: HabitPlan, withStages: boolean) => {
    let habit;
    try {
      habit = await create({ plan, withStages });
    } catch {
      return; // the form shows `error` and keeps everything the user entered
    }
    clearStarterHabit();
    toast.success("Your habit is ready.");
    // Someone who asked for a squad meets it first.
    navigate(habit.groupId ? `/squad-match/${habit.groupId}` : "/dashboard");
  };

  return (
    <div className="min-h-dvh bg-canvas">
      <CreateHabitNavbar />

      <main className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
        <CreateHabitFlow
          onSave={handleSave}
          isSaving={isSaving}
          error={error}
          onClearError={clearError}
          activeHabits={habits.filter((habit) => !habit.paused).length}
        />
      </main>
    </div>
  );
};

export default CreateHabitPage;
