import { Link } from "react-router-dom";

import { themeOf } from "./themes";
import { useLiveEvents } from "../../hooks/useLiveEvents";
import { isOver } from "../../utils/events";

/** The way back into the event someone plays in, from every page of the dashboard. */
export default function EventDoor({ className, iconOnly = false }: { className: string; iconOnly?: boolean }) {
  const { events } = useLiveEvents();
  const event = events.find((one) => one.participation && !isOver(one));
  const theme = themeOf(event?.theme);
  if (!event || !theme) return null;
  const Icon = theme.icon;
  return (
    <Link
      to={`/events/${event.id}`}
      title={iconOnly ? event.name : undefined}
      aria-label={`Back to ${event.name}`}
      className={`${theme.className} flex items-center rounded-xl bg-night font-game uppercase whitespace-nowrap text-sun transition hover:brightness-150 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-green-600 ${className}`}
    >
      <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
      {!iconOnly && event.name}
    </Link>
  );
}
