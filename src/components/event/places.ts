import { Backpack, House, Swords, Trophy, UserRound, type LucideIcon } from "lucide-react";

/** Where to go inside an event. The paths follow /events/:eventId. */
export const PLACES: { path: string; name: string; icon: LucideIcon }[] = [
  { path: "", name: "Home", icon: House },
  { path: "avatar", name: "Avatar", icon: UserRound },
  { path: "quests", name: "Quests", icon: Swords },
  { path: "leaderboard", name: "Ranks", icon: Trophy },
  { path: "rewards", name: "Rewards", icon: Backpack },
];

/** The weekly review. It belongs to the quests, so it has no button of its own. */
export const REFLECTION = "reflection";

export const isPlace = (path: string | undefined) => !path || path === REFLECTION || PLACES.some((place) => place.path === path);
