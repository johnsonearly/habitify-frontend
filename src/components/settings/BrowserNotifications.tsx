import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import Button from "../dashboard/ui/Button";
import Panel from "../dashboard/ui/Panel";
import { toApiError } from "../../api/errors";
import { isPushOn, pushSupported, repairPush, testPush, turnPushOff, turnPushOn } from "../../utils/push";

/** Pop-ups outside the app, for this browser only. The browser's own question comes after the explanation. */
export default function BrowserNotifications({ publicKey }: { publicKey: string }) {
  const [on, setOn] = useState<boolean | null>(null);
  const [denied, setDenied] = useState(() => pushSupported() && Notification.permission === "denied");
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    void repairPush(publicKey)
      .catch(() => {})
      .then(isPushOn)
      .then(setOn, () => setOn(false));
  }, [publicKey]);

  const attempt = async (action: () => Promise<void>, failure: string) => {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      const { kind, message } = toApiError(error);
      toast.error(kind === "unknown" ? failure : message);
    }
    setBusy(false);
  };

  const enable = () =>
    attempt(async () => {
      const result = await turnPushOn(publicKey);
      setOn(result === "on");
      setDenied(result === "denied");
      if (result === "on") toast.success("This browser will show your reminders.");
    }, "This browser wouldn't switch notifications on. Your reminders still show up in the app.");

  const disable = () =>
    attempt(async () => {
      await turnPushOff();
      setOn(false);
      toast.success("Switched off for this browser.");
    }, "We couldn't switch that off. Please try again.");

  const test = () =>
    attempt(async () => {
      setTesting(true);
      const accepted = await testPush().finally(() => setTesting(false));
      if (accepted) {
        toast.success("Sent. If nothing appears, allow notifications for this browser in your computer's settings.", { duration: 8000 });
      } else {
        toast.error("Your browser didn't take the message. Switch pop-ups off and on again, then try once more.");
      }
    }, "We couldn't send a test. Please try again.");

  const unavailable = !pushSupported()
    ? "This browser can't show pop-ups. On an iPhone or iPad, add SquadUp to your Home Screen first. Your reminders still appear in the app."
    : denied
      ? "Notifications are blocked for SquadUp in this browser. You can allow them in the browser's site settings, then reload this page."
      : null;

  return (
    <Panel className="p-5 sm:p-6">
      <p className="max-w-prose text-base leading-relaxed text-gray-700">
        {unavailable ??
          (on
            ? "Reminders pop up on this browser, even when SquadUp is closed."
            : "Get your reminders as a pop-up, even when SquadUp is closed. Only what you choose below, and never during quiet hours.")}
      </p>
      {!unavailable && on !== null && (
        <div className="mt-4 flex flex-wrap gap-3">
          {on ? (
            <>
              <Button disabled={busy} onClick={test}>
                {testing ? "Sending..." : "Send me a test"}
              </Button>
              <Button disabled={busy} onClick={disable}>
                Switch off
              </Button>
            </>
          ) : (
            <Button variant="primary" disabled={busy} onClick={enable}>
              Turn on pop-ups
            </Button>
          )}
        </div>
      )}
    </Panel>
  );
}
