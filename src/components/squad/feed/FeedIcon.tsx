import {
  Flame,
  Check,
  Trophy,
  ArrowUp,
} from "lucide-react";
import type { FeedActivityType } from "../../../types";

interface Props {
  type: FeedActivityType;
}

export default function FeedIcon({ type }: Props) {
  switch (type) {
    case "streak":
      return (
        <Flame
          size={18}
          className="text-orange-500"
        />
      );

    case "checkin":
      return (
        <Check
          size={18}
          className="text-emerald-500"
        />
      );

    case "badge":
      return (
        <Trophy
          size={18}
          className="text-emerald-500"
        />
      );

    case "promotion":
      return (
        <ArrowUp
          size={18}
          className="text-indigo-500"
        />
      );

    default:
      return null;
  }
}