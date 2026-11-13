import { NavLink } from "react-router-dom";
import { LogOut } from "lucide-react";

import { navItems } from "./navItems";

interface HeaderProps {
  onSignOut: () => void;
}

/** Slim top bar shown on phones, where the sidebar is hidden. */
export function MobileHeader({ onSignOut }: HeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-100 bg-white px-5 md:hidden">
      <span className="text-lg font-bold tracking-tight text-black">
        Squad<span className="text-green-600">Up</span>
      </span>
      <button
        type="button"
        onClick={onSignOut}
        aria-label="Sign out"
        className="-mr-2 cursor-pointer rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900"
      >
        <LogOut size={18} />
      </button>
    </header>
  );
}

/** Bottom tab bar shown on phones. */
export function MobileTabBar() {
  return (
    <nav aria-label="Dashboard" className="flex shrink-0 border-t border-gray-100 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {navItems.map(({ label, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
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
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
