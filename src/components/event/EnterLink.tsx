import { gameButton } from "./gameStyles";
import TransitionLink from "../../layout/TransitionLink";
import { rememberEvent } from "../../utils/eventIntent";
import { isSignedIn } from "../../utils/session";
import type { LiveEvent } from "../../types";

/** The way into an event from the outside. Someone new plans a habit first, and ends up in the event with it. */
export default function EnterLink({ event, size, className = "" }: { event: LiveEvent; size?: "lg" | "md" | "sm"; className?: string }) {
  const { id, name, status } = event;
  const signedIn = isSignedIn();
  return (
    <TransitionLink
      to={signedIn ? `/events/${id}` : "/create-habit"}
      onClickCapture={() => !signedIn && status !== "UPCOMING" && rememberEvent(id)}
      className={`${gameButton("lime", size)} ${className}`}
    >
      {status === "UPCOMING" ? "Get ready" : status === "REGISTRATION" ? "Save my spot" : `Enter ${name}`}
    </TransitionLink>
  );
}
