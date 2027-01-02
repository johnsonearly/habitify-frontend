import { NavLink, useParams } from "react-router-dom";

import { PLACES, REFLECTION } from "./places";

/** The ways around the event. Along the bottom on a phone, where a thumb can reach them. */
export default function EventNav({ eventId, name }: { eventId: string; name: string }) {
  const { place } = useParams();
  return (
    <nav aria-label={name} className="fixed inset-x-0 bottom-0 z-20 border-t-4 border-dusk bg-night pb-[env(safe-area-inset-bottom)] text-white md:static md:border-0 md:pb-0">
      <ul className="mx-auto grid max-w-lg grid-cols-5 md:flex md:max-w-none md:gap-1">
        {PLACES.map(({ path, name, icon: Icon }) => (
          <li key={path}>
            <NavLink
              to={`/events/${eventId}${path && `/${path}`}`}
              end
              className={({ isActive }) =>
                `flex h-16 flex-col items-center justify-center gap-1 text-xs font-bold focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white md:h-11 md:flex-row md:gap-2 md:rounded-lg md:px-2.5 lg:px-3.5 md:text-sm ${
                  isActive || (path === "quests" && place === REFLECTION) ? "bg-sun text-night" : "hover:bg-dusk"
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {name}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
