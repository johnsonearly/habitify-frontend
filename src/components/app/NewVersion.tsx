import { useState } from "react";
import { useLocation } from "react-router-dom";

import Button from "../dashboard/ui/Button";
import { switchToNewVersion, useNewVersion } from "../../utils/pwa";

/** Pages where someone is in the middle of filling something in. The message can wait until they're done. */
const BUSY = /^\/(create-habit|get-started|signin|oauth|review|settings)|\/edit$/;

/** Reloading is always the person's own choice. */
export default function NewVersion() {
  const { ready } = useNewVersion();
  const { pathname } = useLocation();
  const [later, setLater] = useState(false);
  const [switching, setSwitching] = useState(false);
  if (!ready || later || BUSY.test(pathname)) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-lg md:bottom-6 md:left-auto md:right-6 md:mx-0"
    >
      <p className="text-sm text-gray-700">
        <span className="font-semibold text-gray-900">There's a new version of SquadUp.</span> Updating takes a second.
      </p>
      <div className="flex gap-2">
        <Button size="sm" className="border-transparent" onClick={() => setLater(true)}>
          Later
        </Button>
        <Button
          size="sm"
          variant="primary"
          disabled={switching}
          onClick={() => {
            setSwitching(true);
            switchToNewVersion();
          }}
        >
          {switching ? "Updating..." : "Update"}
        </Button>
      </div>
    </div>
  );
}
