import { LayoutDashboard, ListTodo, Settings, User, Users } from "lucide-react";

export const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Habits", path: "/habits", icon: ListTodo },
  { label: "Squad", path: "/squad", icon: Users },
  { label: "Profile", path: "/profile", icon: User },
  { label: "Settings", path: "/settings", icon: Settings },
];
