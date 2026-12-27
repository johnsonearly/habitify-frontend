import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuthStore } from "../store/useAuthStore";
import { isSignedIn } from "../utils/session";

const PROBLEMS: Record<string, string> = {
  "email-in-use": "You already have an account with this email. Sign in with your password, then connect Google in Settings.",
  "google-in-use": "That Google account already belongs to another SquadUp account.",
  cancelled: "Google sign-in was cancelled.",
};

/** Where the backend sends people after Google. `result` only picks a message: the session is in a cookie. */
export default function GoogleCallbackPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const finishGoogleSignIn = useAuthStore((state) => state.finishGoogleSignIn);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // React runs effects twice in development
    started.current = true;

    const giveUp = (message = "We couldn't sign you in with Google. Please try again.") => {
      toast.error(message, { duration: 8000 });
      navigate(isSignedIn() ? "/settings" : "/signin", { replace: true });
    };

    const finish = async () => {
      const result = params.get("result") ?? "";
      if (result === "connected") {
        toast.success("Google is connected. You can use it to sign in.");
        navigate("/settings", { replace: true });
      } else if (result === "new" || result === "welcome-back") {
        const { success } = await finishGoogleSignIn();
        if (!success) return giveUp();
        toast.success(result === "new" ? "Account ready. Let's plan your first habit." : "Welcome back!");
        navigate(result === "new" ? "/create-habit" : "/dashboard", { replace: true });
      } else {
        giveUp(PROBLEMS[result]);
      }
    };
    void finish();
  }, [params, navigate, finishGoogleSignIn]);

  return (
    <main className="grid min-h-screen place-items-center bg-white px-6">
      <p role="status" className="text-base text-gray-600">
        Signing you in...
      </p>
    </main>
  );
}
