import { LayoutDashboard, ListTodo, Settings, User, Users } from "lucide-react";

/** The sidebar shows all of these. The phone's tab bar has room for the four places people go every day. */
export const navItems = [
  { label: "Dashboard", shortLabel: "Home", path: "/dashboard", icon: LayoutDashboard },
  { label: "Habits", path: "/habits", icon: ListTodo },
  { label: "Squad", path: "/squad", icon: Users },
  { label: "Profile", path: "/profile", icon: User },
  { label: "Settings", path: "/settings", icon: Settings },
];

export const tabItems = navItems.filter(({ path }) => path !== "/settings");
