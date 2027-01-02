import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Bell, LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";

import EventDoor from "../event/EventDoor";
import { navItems } from "./navItems";

interface Props {
  onSignOut: () => void;
  unread: number;
}

const COLLAPSE_QUERY = "(max-width: 1023px)";

export default function Sidebar({ onSignOut, unread }: Props) {
  // Collapsed by default on tablet widths, expanded on desktop. Users can still toggle it.
  const [collapsed, setCollapsed] = useState(() => window.matchMedia(COLLAPSE_QUERY).matches);

  useEffect(() => {
    const mediaQuery = window.matchMedia(COLLAPSE_QUERY);
    const handleChange = (event: MediaQueryListEvent) => setCollapsed(event.matches);

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const itemClass = `flex h-10 items-center rounded-xl text-sm font-medium transition-colors ${
    collapsed ? "justify-center" : "gap-3 px-3"
  }`;

  return (
    <aside
      className={`relative z-10 hidden shrink-0 flex-col border-r border-gray-100 bg-white transition-[width] duration-200 md:flex ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      <div className={`flex h-16 items-center ${collapsed ? "justify-center" : "justify-between px-5"}`}>
        {collapsed ? (
          <span className="text-lg font-bold text-black">
            S<span className="text-green-600">U</span>
          </span>
        ) : (
          <span className="text-xl font-bold tracking-tight text-black">
            Squad<span className="text-green-600">Up</span>
          </span>
        )}

        {!collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Collapse sidebar"
            className="cursor-pointer rounded-xl p-1.5 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-700"
          >
            <PanelLeftClose size={18} />
          </button>
        )}
      </div>

      <nav aria-label="Dashboard" className="flex-1 space-y-1 px-3 py-2">
        <EventDoor className={`mb-3 h-11 ${collapsed ? "justify-center" : "gap-3 px-3"}`} iconOnly={collapsed} />
        {navItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            data-tour={`nav-${path.slice(1)}`}
            title={collapsed ? label : undefined}
            aria-label={collapsed ? label : undefined}
            className={({ isActive }) =>
              `${itemClass} ${
                isActive
                  ? "bg-green-100 font-semibold text-green-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`
            }
          >
            <Icon size={18} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-gray-100 px-3 py-3">
        <NavLink
          to="/notifications"
          title={collapsed ? "Notifications" : undefined}
          aria-label={unread > 0 ? `Notifications, ${unread} new` : "Notifications"}
          className={({ isActive }) =>
            `${itemClass} ${isActive ? "bg-green-100 font-semibold text-green-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`
          }
        >
          <span className="relative">
            <Bell size={18} />
            {collapsed && unread > 0 && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-green-600" />}
          </span>
          {!collapsed && <span className="flex-1">Notifications</span>}
          {!collapsed && unread > 0 && (
            <span className="rounded-full bg-green-600 px-2 text-xs font-semibold leading-5 text-white">{unread}</span>
          )}
        </NavLink>
        {collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className={`${itemClass} w-full cursor-pointer text-gray-500 hover:bg-gray-50 hover:text-gray-900`}
          >
            <PanelLeftOpen size={18} />
          </button>
        )}
        <button
          type="button"
          onClick={onSignOut}
          title={collapsed ? "Sign out" : undefined}
          aria-label={collapsed ? "Sign out" : undefined}
          className={`${itemClass} w-full cursor-pointer text-gray-500 hover:bg-gray-50 hover:text-gray-900`}
        >
          <LogOut size={18} />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}
