import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";

import EmptyState from "../../components/dashboard/ui/EmptyState";
import LoadError from "../../components/dashboard/ui/LoadError";
import PageHeader from "../../components/dashboard/ui/PageHeader";
import Panel from "../../components/dashboard/ui/Panel";
import { buttonClass } from "../../components/dashboard/ui/buttonStyles";
import { recordEvent } from "../../api/services/notifications.service";
import { useNotifications } from "../../hooks/useNotifications";
import { formatMoment } from "../../utils/date";

export default function NotificationsPage() {
  const { items, unread, isLoading, error, refetch, markAllRead } = useNotifications();
  // Opening the page reads them, but keep showing which ones were new.
  const [fresh, setFresh] = useState<string[]>([]);
  const newOnes = items.filter((item) => !item.read && !fresh.includes(item.id)).map((item) => item.id);
  if (newOnes.length > 0) setFresh([...fresh, ...newOnes]);

  useEffect(() => {
    if (unread > 0) markAllRead();
  }, [unread, markAllRead]);

  const renderBody = () => {
    if (isLoading) return <p className="p-6 text-base text-gray-600">Getting your notifications...</p>;
    if (error) return <LoadError title="We couldn't load your notifications" error={error} onRetry={refetch} />;
    if (items.length === 0) {
      return (
        <EmptyState
          icon={Bell}
          title="Nothing here yet"
          description="Reminders you set on a habit show up here, along with anything else you switch on in settings."
        />
      );
    }
    return (
      <ul className="divide-y divide-gray-100">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              to={item.link}
              onClick={() => recordEvent("NOTIFICATION_OPENED", item.id)}
              className="flex items-start gap-3 px-4 py-4 transition-colors hover:bg-gray-50 sm:px-6"
            >
              <span
                aria-hidden="true"
                className={`mt-2 h-2 w-2 shrink-0 rounded-full ${fresh.includes(item.id) ? "bg-green-600" : "bg-transparent"}`}
              />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-gray-900 [overflow-wrap:anywhere]">
                  {fresh.includes(item.id) && <span className="sr-only">New: </span>}
                  {item.title}
                </span>
                {item.body && <span className="mt-0.5 block text-sm text-gray-600 [overflow-wrap:anywhere]">{item.body}</span>}
              </span>
              <span className="shrink-0 text-sm text-gray-500 first-letter:uppercase">{formatMoment(item.createdAt)}</span>
            </Link>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        title="Notifications"
        action={
          <Link to="/settings" className={buttonClass("secondary")}>
            Choose what you get
          </Link>
        }
      />
      <Panel className="overflow-hidden">{renderBody()}</Panel>
    </div>
  );
}
