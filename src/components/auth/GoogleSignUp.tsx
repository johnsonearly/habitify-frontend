import { useState, type FormEvent } from "react";

import BirthDateField from "./BirthDateField";
import EmailConsent from "./EmailConsent";
import { useAuthStore } from "../../store/useAuthStore";
import { birthDateProblem } from "../../utils/age";

/** The last step for someone new from Google, which doesn't say how old they are. No account exists before this. */
export default function GoogleSignUp({ onDone }: { onDone: () => void }) {
  const { registerWithGoogle, isLoading } = useAuthStore();
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [emailUpdates, setEmailUpdates] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = birthDateProblem(dateOfBirth);
    setProblem(found);
    setError(null);
    if (found) return;
    const { success } = await registerWithGoogle(dateOfBirth, emailUpdates);
    if (success) onDone();
    else setError(useAuthStore.getState().error);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">One last thing</h1>
        <p className="mt-2 text-sm text-zinc-500">Google doesn't tell us your age, so we have to ask.</p>
      </div>
      <BirthDateField
        value={dateOfBirth}
        problem={problem}
        onChange={(value) => {
          setDateOfBirth(value);
          setProblem(null);
        }}
      />
      <EmailConsent checked={emailUpdates} onChange={setEmailUpdates} />
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isLoading}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-green-600 text-sm font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
      >
        {isLoading ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}
