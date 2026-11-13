import { Flame } from "lucide-react";

interface Props {
  days: number;
  /** Spell out "day streak" where the flame alone could be ambiguous. */
  label?: boolean;
}

export default function Streak({ days, label = false }: Props) {
  return (
    <span
      className="inline-flex items-center gap-1 text-sm font-semibold text-green-700"
      aria-label={`${days} day streak`}
      title={`${days} day streak`}
    >
      <Flame className="h-4 w-4" aria-hidden="true" />
      {days}
      {label && <span className="font-medium text-gray-600">day streak</span>}
    </span>
  );
}
