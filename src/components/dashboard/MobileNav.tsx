import { NavLink } from "react-router-dom";
import { Bell, Settings } from "lucide-react";

import EventDoor from "../event/EventDoor";
import { tabItems } from "./navItems";

const iconClass = ({ isActive }: { isActive: boolean }) =>
  `relative flex h-11 w-11 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-green-600 ${
    isActive ? "text-green-700" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
  }`;

/** Slim top bar shown on phones, where the sidebar is hidden. Signing out is in Settings, away from stray thumbs. */
export function MobileHeader({ unread }: { unread: number }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-100 bg-white px-5 md:hidden">
      <span className="text-lg font-bold tracking-tight text-black">
        Squad<span className="text-green-600">Up</span>
      </span>
      <EventDoor className="ml-auto mr-1 h-11 gap-1.5 px-3 text-xs max-[359px]:px-2 max-[359px]:[&>svg]:hidden" />
      <div className="-mr-3 flex items-center">
        <NavLink
          to="/notifications"
          aria-label={unread > 0 ? `Notifications, ${unread} new` : "Notifications"}
          className={iconClass}
        >
          <Bell size={20} />
          {unread > 0 && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-green-600" />}
        </NavLink>
        <NavLink to="/settings" aria-label="Settings" className={iconClass}>
          <Settings size={20} />
        </NavLink>
      </div>
    </header>
  );
}

/** Bottom tab bar shown on phones. */
export function MobileTabBar() {
  return (
    <nav aria-label="Dashboard" className="flex shrink-0 border-t border-gray-100 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {tabItems.map(({ label, shortLabel, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          data-tour={`nav-${path.slice(1)}`}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium transition-colors ${
              isActive ? "text-green-700" : "text-gray-500"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                  isActive ? "bg-green-100" : ""
                }`}
              >
                <Icon size={20} />
              </span>
              {shortLabel ?? label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
