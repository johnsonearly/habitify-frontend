import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import GoogleSignUp from "../components/auth/GoogleSignUp";
import { useAuthStore } from "../store/useAuthStore";
import { readDraft } from "../utils/habitDraft";
import { currentUsername, isSignedIn } from "../utils/session";
import { readStarterHabit } from "../utils/starterHabit";

const PROBLEMS: Record<string, string> = {
  "email-in-use": "You already have an account with this email. Sign in with your password, then connect Google in Settings.",
  "google-in-use": "That Google account already belongs to another SquadUp account.",
  cancelled: "Google sign-in was cancelled.",
};

/** Where the backend sends people after Google. `result` only picks what to show: the session is in a cookie. */
export default function GoogleCallbackPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const finishGoogleSignIn = useAuthStore((state) => state.finishGoogleSignIn);
  const started = useRef(false);
  const isNew = params.get("result") === "new";
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (isNew || started.current) return; // React runs effects twice in development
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
      } else if (result === "welcome-back") {
        const { success } = await finishGoogleSignIn();
        if (!success) return giveUp();
        const draft = readDraft(currentUsername());
        toast.success(draft?.waiting ? "Welcome back! Your plan is ready to save." : "Welcome back!");
        navigate(draft?.waiting ? "/create-habit" : "/dashboard", { replace: true });
      } else {
        giveUp(PROBLEMS[result]);
      }
    };
    void finish();
  }, [isNew, params, navigate, finishGoogleSignIn]);

  const welcome = () => {
    setDone(true);
    const draft = readDraft(currentUsername());
    toast.success(draft ? "Account ready. Your plan is just as you left it." : "Account ready.");
    navigate(draft || readStarterHabit() ? "/create-habit" : "/welcome", { replace: true });
  };

  if (isNew && !done) {
    return (
      <main className="grid min-h-screen place-items-center bg-white px-6 py-12">
        <GoogleSignUp onDone={welcome} />
      </main>
    );
  }

  return (
    <main className="grid min-h-screen place-items-center bg-white px-6">
      <p role="status" className="text-base text-gray-600">
        Signing you in...
      </p>
    </main>
  );
}
