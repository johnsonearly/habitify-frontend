import { Edit2 } from "lucide-react";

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
  const progress = (currentXP / nextLevelXP) * 100;

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <section className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-1 gap-6">
          {/* Avatar */}
          {avatar ? (
            <img
              src={avatar}
              alt={name}
              className="h-20 w-20 rounded-full object-cover ring-4 ring-white shadow-sm"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-green-50 to-green-100 text-2xl font-bold text-green-700 ring-4 ring-white shadow-sm">
              {initials}
            </div>
          )}

          {/* Content */}
          <div className="flex-1">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                  {name}
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  Member since {memberSince}
                </p>

                <div className="mt-4 inline-flex items-center rounded-full border border-green-200 bg-green-50 px-4 py-1.5 text-sm font-medium text-green-700">
                  Level {level} • {title}
                </div>
              </div>

              <button
                onClick={onEditProfile}
                className="inline-flex items-center gap-2 rounded-xl border border-green-600 bg-white px-5 py-3 font-medium text-green-700 transition hover:bg-green-600 hover:text-white"
              >
                <Edit2 size={18} />
                Edit Profile
              </button>
            </div>

            {/* XP */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">
                  {currentXP} / {nextLevelXP} XP
                </span>

                <span className="text-gray-500">
                  {nextLevelXP - currentXP} XP to Level {level + 1}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-green-600 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}