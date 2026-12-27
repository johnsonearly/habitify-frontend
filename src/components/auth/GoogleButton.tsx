import { useState } from "react";

import GoogleLogo from "./GoogleLogo";
import { goToGoogle } from "../../api/services/user.service";
import { useSignInProviders } from "../../hooks/useUser";

/** "Continue with Google" for signing in and signing up. Hidden when the server isn't set up for it. */
export default function GoogleButton() {
  const { google } = useSignInProviders();
  const [leaving, setLeaving] = useState(false);
  if (!google) return null;

  return (
    <div className="mb-6">
      <button
        type="button"
        disabled={leaving}
        onClick={() => {
          setLeaving(true);
          goToGoogle();
        }}
        className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-zinc-300 bg-white text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:opacity-60"
      >
        <GoogleLogo />
        {leaving ? "Opening Google..." : "Continue with Google"}
      </button>
      <div className="mt-6 flex items-center gap-3 text-xs text-zinc-500">
        <span className="h-px flex-1 bg-zinc-200" />
        or
        <span className="h-px flex-1 bg-zinc-200" />
      </div>
    </div>
  );
}
