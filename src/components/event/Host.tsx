import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import Art from "./Art";
import type { Mood } from "./art/huss";
import type { EventTheme } from "./themes";

interface Props {
  theme: EventTheme;
  mood?: Mood;
  /** What they say. */
  children: ReactNode;
  /** What tapping them does, in words. */
  tapLabel: string;
  onTap: () => void;
  className?: string;
}

const CHEER_MS = 700;

/** The event's character with something to say. Tapping either of them goes on, and they're happy about it. */
export default function Host({ theme, mood = "ready", children, tapLabel, onTap, className = "" }: Props) {
  const [cheering, setCheering] = useState(false);
  const timer = useRef(0);
  const now = cheering ? "cheering" : mood;
  const parts = useMemo(() => theme.art.mascot(now), [theme, now]);
  const size = useMemo(() => theme.art.mascot("ready"), [theme]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const tap = () => {
    window.clearTimeout(timer.current);
    setCheering(true);
    timer.current = window.setTimeout(() => setCheering(false), CHEER_MS);
    onTap();
  };

  return (
    <div className={`flex items-center gap-4 sm:gap-6 ${className}`}>
      <button
        type="button"
        onClick={tap}
        aria-label={tapLabel}
        className="entrance-host shrink-0 cursor-pointer rounded-xl p-1 transition-transform active:scale-95 focus-visible:outline-3 focus-visible:outline-white"
      >
        <Art parts={parts} sizeOf={size} className="h-24 w-20 sm:h-32 sm:w-28" />
      </button>
      {/* The button says the same to a keyboard, so this is only a bigger place to tap. */}
      <div onClick={tap} className="entrance-bubble relative min-w-0 origin-left cursor-pointer rounded-xl bg-white px-4 py-3.5 text-night sm:px-6 sm:py-5">
        <span aria-hidden="true" className="absolute -left-1.5 top-1/2 -mt-2 h-4 w-4 rotate-45 bg-white" />
        <div className="relative">{children}</div>
      </div>
    </div>
  );
}
