import { CloudOff } from "lucide-react";

import Button from "../dashboard/ui/Button";
import { useConnected } from "../../hooks/useConnected";
import { dismissFailed, usePendingCheckIns } from "../../hooks/usePendingCheckIns";

/** One quiet line under the header when there is no connection, or when a check-in made without one got lost. */
export default function AppStatus() {
  const connected = useConnected();
  const items = usePendingCheckIns((state) => state.items);
  const waiting = items.filter((item) => item.state === "waiting").length;
  const failed = items.length - waiting;

  const connection = !connected
    ? waiting > 0
      ? `No connection. ${waiting === 1 ? "1 check-in is" : `${waiting} check-ins are`} waiting on this device.`
      : "No connection. You can still check in, and it's sent when you're back."
    : waiting > 0
      ? `${waiting === 1 ? "1 check-in isn't" : `${waiting} check-ins aren't`} saved yet. We keep trying.`
      : null;

  return (
    <div role="status" className="relative z-10 shrink-0 text-sm text-gray-700">
      {connection && (
        <p className="flex items-center justify-center gap-2 border-b border-gray-200 bg-gray-100 px-5 py-2 text-center">
          <CloudOff className="h-4 w-4 shrink-0 text-gray-500" aria-hidden="true" />
          {connection}
        </p>
      )}
      {failed > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-b border-gray-200 bg-white px-5 py-2.5">
          <p>
            {failed === 1 ? "1 check-in" : `${failed} check-ins`} made offline couldn't be saved. The day was over before you
            were back online, or the habit has changed.
          </p>
          <Button size="sm" onClick={dismissFailed}>
            OK
          </Button>
        </div>
      )}
    </div>
  );
}
