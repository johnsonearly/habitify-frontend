import { Award, CalendarCheck, Footprints, Repeat, RotateCcw, Sprout, TreeDeciduous, type LucideIcon } from "lucide-react";

import { themeOf } from "../event/themes";
import type { AchievementId } from "../../types";

const ICONS: Record<AchievementId, LucideIcon> = {
  FIRST_STEP: Footprints,
  FINDING_YOUR_RHYTHM: Repeat,
  BACK_ON_TRACK: RotateCcw,
  FULL_WEEK: CalendarCheck,
  SHOWING_UP: Sprout,
  CONSISTENCY_BUILDER: TreeDeciduous,
};

/** Filled once earned, an outline until then. */
export default function AchievementBadge({ id, theme, earned }: { id: string; /** Of the event it was for. */ theme?: string | null; earned: boolean }) {
  const event = themeOf(theme);
  const Icon = event?.icon ?? ICONS[id as AchievementId] ?? Award; // a newer backend may know more of them
  return (
    <span
      aria-hidden="true"
      className={`flex h-11 w-11 shrink-0 items-center justify-center ${event ? `rounded-lg ${event.className}` : "rounded-full"} ${
        event ? "bg-night text-sun" : earned ? "bg-green-600 text-white" : "border-2 border-dashed border-gray-300 text-gray-400"
      }`}
    >
      <Icon className="h-5 w-5" />
    </span>
  );
}
