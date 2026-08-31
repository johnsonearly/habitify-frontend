import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ListTodo,
  Users,
  User,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

const menuItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Habits",
    path: "/habits",
    icon: ListTodo,
  },
  {
    label: "My Squad",
    path: "/squad",
    icon: Users,
  },
  {
    label: "Profile",
    path: "/profile",
    icon: User,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 1023px)");

    const handleScreenChange = (event: MediaQueryListEvent) => {
      setCollapsed(event.matches);
    };

    // Set initial state
    setCollapsed(mediaQuery.matches);

    // Listen for screen size changes
    mediaQuery.addEventListener("change", handleScreenChange);

    return () => {
      mediaQuery.removeEventListener("change", handleScreenChange);
    };
  }, []);

  return (
    <aside
      className={`flex h-screen flex-col border-r bg-white transition-all duration-300 ${
        collapsed ? "w-20" : "w-65"
      }`}
    >
      {/* HEADER */}
      <div
        className={`border-b transition-all duration-300 ${
          collapsed ? "p-4" : "p-6"
        }`}
      >
        <div
          className={`flex items-center ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          {/* Logo */}
          {collapsed ? (
            <h1 className="text-xl font-bold text-black">
              S<span className="text-green-500">U</span>
            </h1>
          ) : (
            <div>
              <h1 className="text-xl font-bold text-black">
                Squad<span className="text-green-500">Up</span>
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Build consistency daily
              </p>
            </div>
          )}

          {/* Toggle */}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-green-50 hover:text-green-600"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}
          </button>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-2 p-3">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center rounded-xl py-3 transition-all duration-200 ${
                  collapsed
                    ? "justify-center px-3"
                    : "gap-3 px-4"
                } ${
                  isActive
                    ? "bg-green-500 text-white shadow-lg"
                    : "text-gray-600 hover:bg-green-50 hover:text-green-600"
                }`
              }
            >
              <Icon size={20} />

              {!collapsed && (
                <span className="whitespace-nowrap">
                  {item.label}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* STREAK */}
      <div className="border-t p-3">
        <div
          className={`rounded-xl bg-green-50 text-green-700 ${
            collapsed
              ? "flex justify-center p-3"
              : "p-4"
          }`}
        >
          {collapsed ? (
            <span className="text-l">🔥</span>
          ) : (
            "🔥 Keep your streak alive!"
          )}
        </div>
      </div>
    </aside>
  );
}