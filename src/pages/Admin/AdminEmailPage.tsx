import { NavLink, Navigate, useParams } from "react-router-dom";

import { AutomaticEmails, Emails, Log, Overview } from "../../components/admin/sections";
import PageHeader from "../../components/dashboard/ui/PageHeader";
import { useUser } from "../../hooks/useUser";

const TABS = [
  { path: "", label: "Overview" },
  { path: "emails", label: "Emails" },
  { path: "automatic", label: "Automatic" },
  { path: "log", label: "Log" },
];

/** Hiding this page isn't what protects it: the backend refuses everything here to anyone who isn't an admin. */
export default function AdminEmailPage() {
  const { section = "" } = useParams();
  const { user, isLoading, error } = useUser();
  if (isLoading) return <p role="status">One moment...</p>;
  if (!user?.admin) return error ? <p role="alert">{error.message}</p> : <Navigate to="/dashboard" replace />;
  if (!TABS.some(({ path }) => path === section)) return <Navigate to="/admin/email" replace />;

  return (
    <div className="space-y-8">
      <PageHeader title="Emails" subtitle="What goes out by itself, whether it arrives, and what went wrong." />
      <nav aria-label="Emails" className="-mx-5 flex gap-1 overflow-x-auto border-b border-gray-200 px-5">
        {TABS.map(({ path, label }) => (
          <NavLink
            key={path}
            to={path ? `/admin/email/${path}` : "/admin/email"}
            end={path === ""}
            className={({ isActive }) =>
              `shrink-0 border-b-3 px-3.5 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-green-600 ${isActive ? "border-green-600 text-gray-900" : "border-transparent text-gray-600 hover:text-gray-900"}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      {section === "emails" ? <Emails /> : section === "automatic" ? <AutomaticEmails /> : section === "log" ? <Log /> : <Overview />}
    </div>
  );
}
