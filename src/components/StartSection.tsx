import { ArrowRight } from "lucide-react";

import TransitionLink from "../layout/TransitionLink";
import { isSignedIn } from "../utils/session";

const StartSection = () => {
  const signedIn = isSignedIn();
  return (
    <section className="bg-white px-6 py-20 md:py-28">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-green-600 via-green-600 to-green-700 px-6 py-16 text-center text-white shadow-2xl shadow-green-600/20 md:px-16 md:py-20">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl md:leading-tight">
            Start with one small action. Build from there.
          </h2>
          <TransitionLink
            to={signedIn ? "/dashboard" : "/get-started"}
            className="group mt-10 inline-flex h-14 items-center justify-center gap-2 rounded-full bg-white px-8 text-sm font-semibold text-gray-900 transition duration-200 hover:bg-gray-50 hover:shadow-lg active:scale-[0.98]"
          >
            <span>{signedIn ? "Open dashboard" : "Start Building Your Habits"}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </TransitionLink>
        </div>
      </div>
    </section>
  );
};

export default StartSection;
