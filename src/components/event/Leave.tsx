import { useState } from "react";
import { AnimatePresence } from "framer-motion";

import { gameLink } from "./gameStyles";
import Button from "../dashboard/ui/Button";
import Dialog from "../dashboard/ui/Dialog";
import { useTakePart } from "../../hooks/useLiveEvents";
import type { LiveEvent } from "../../types";

export default function Leave({ event }: { event: LiveEvent }) {
  const { leave, isSaving, error } = useTakePart(event.id);
  const [asking, setAsking] = useState(false);
  const close = () => setAsking(false);
  return (
    <>
      <button type="button" onClick={() => setAsking(true)} className={`cursor-pointer text-sm ${gameLink}`}>
        Leave {event.name}
      </button>
      {error && <p role="alert">{error.message}</p>}
      <AnimatePresence>
        {asking && (
          <Dialog
            title={`Leave ${event.name}?`}
            onClose={close}
            actions={
              <>
                <Button onClick={close}>Stay in</Button>
                <Button variant="dangerOutline" disabled={isSaving} onClick={() => void leave().then(close, close)}>
                  Leave
                </Button>
              </>
            }
          >
            <p>Your habits, check-ins and XP stay exactly as they are, and others no longer see you here. Change your mind before it ends, and you and your avatar carry on where you left off.</p>
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
}
