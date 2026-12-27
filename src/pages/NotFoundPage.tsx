import { Link } from "react-router-dom";

import { buttonClass } from "../components/dashboard/ui/buttonStyles";
import { isSignedIn } from "../utils/session";

/** Any address that doesn't exist. Leads back to somewhere useful, depending on who is reading. */
export default function NotFoundPage() {
  const signedIn = isSignedIn();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-green-50 to-white px-6 text-center">
      <title>Page not found | SquadUp</title>
      <p className="text-xl font-bold">
        <span className="text-black">Squad</span>
        <span className="text-green-600">Up</span>
      </p>
      <h1 className="mt-10 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">Oops, wrong turn!</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-gray-600">
        This page doesn't exist, or it may have moved. {signedIn ? "Your habits are safe and right where you left them." : "Let's get you back on track."}
      </p>
      <Link to={signedIn ? "/dashboard" : "/"} replace className={`mt-8 ${buttonClass("primary")}`}>
        {signedIn ? "Back to dashboard" : "Back to home"}
      </Link>
    </main>
  );
}
