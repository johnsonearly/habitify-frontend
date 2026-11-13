import { Pencil } from "lucide-react";

import Avatar from "../dashboard/ui/Avatar";
import Button from "../dashboard/ui/Button";
import Pill from "../dashboard/ui/Pill";
import Panel from "../dashboard/ui/Panel";
import ProgressBar from "../dashboard/ui/ProgressBar";

interface ProfileHeaderProps {
  name: string;
  memberSince: string;
  level: number;
  title: string;
  currentXP: number;
  nextLevelXP: number;
  avatar?: string;
  onEditProfile?: () => void;
}

export default function ProfileHeader({
  name,
  memberSince,
  level,
  title,
  currentXP,
  nextLevelXP,
  avatar,
  onEditProfile,
}: ProfileHeaderProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Panel className="p-5 sm:p-7">
      <div className="flex items-start gap-4 sm:gap-5">
        <Avatar initials={initials} size="lg" src={avatar} alt={name} highlight />

        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">{name}</h1>
          <p className="mt-1 text-sm text-gray-600">Member since {memberSince}</p>
          <div className="mt-3">
            <Pill>
              Level {level} · {title}
            </Pill>
          </div>
        </div>

        <Button size="sm" onClick={onEditProfile} className="hidden sm:inline-flex">
          <Pencil size={14} aria-hidden="true" />
          Edit profile
        </Button>
      </div>

      <div className="mt-6">
        <div className="mb-2.5 flex items-baseline justify-between text-sm text-gray-600">
          <span className="font-medium text-gray-900">
            {currentXP} / {nextLevelXP} XP
          </span>
          <span>
            {nextLevelXP - currentXP} XP to level {level + 1}
          </span>
        </div>
        <ProgressBar value={currentXP} max={nextLevelXP} className="h-2" />
      </div>

      <Button onClick={onEditProfile} className="mt-5 w-full sm:hidden">
        <Pencil size={14} aria-hidden="true" />
        Edit profile
      </Button>
    </Panel>
  );
}
