import { AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Share, SquarePlus } from "lucide-react";
import toast from "react-hot-toast";

import Button from "../dashboard/ui/Button";
import Dialog from "../dashboard/ui/Dialog";
import Panel from "../dashboard/ui/Panel";
import SectionHeading from "../dashboard/ui/SectionHeading";
import { dismiss, wasDismissed } from "../../utils/deviceNotes";
import { useInstall } from "../../utils/install";

const WHY = "It opens from your home screen like any other app, and still opens when your connection doesn't.";

function InstallButton({ label }: { label: string }) {
  const { way, ask } = useInstall();
  const [showSteps, setShowSteps] = useState(false);

  const install = async () => {
    if (way === "by-hand") return setShowSteps(true);
    if (await ask()) toast.success("SquadUp is being added to your device.");
  };

  return (
    <>
      <Button size="sm" onClick={install}>
        {label}
      </Button>
      <AnimatePresence>
        {showSteps && (
          <Dialog
            title="Add SquadUp to your home screen"
            onClose={() => setShowSteps(false)}
            actions={
              <Button variant="primary" onClick={() => setShowSteps(false)}>
                Got it
              </Button>
            }
          >
            <p>Apple only lets you do this by hand. It takes three taps in Safari:</p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                Tap <Share className="mx-0.5 inline h-4 w-4" aria-hidden="true" /> <strong>Share</strong>. If you don't see it, it's
                behind the ••• button.
              </li>
              <li>
                Scroll down and tap <SquarePlus className="mx-0.5 inline h-4 w-4" aria-hidden="true" />{" "}
                <strong>Add to Home Screen</strong>.
              </li>
              <li>
                Tap <strong>Add</strong>.
              </li>
            </ol>
            <p>The first time you open it from there, you'll sign in once more.</p>
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
}

/** The one suggestion on the dashboard. "Not now" means it doesn't come back; Settings keeps the option. */
export function InstallSuggestion() {
  const { way } = useInstall();
  const [hidden, setHidden] = useState(() => wasDismissed("install"));
  if (!way || hidden) return null;
  return (
    <section>
      <SectionHeading title="Keep SquadUp close" />
      <Panel className="p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-gray-700">{WHY}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <InstallButton label="Install SquadUp" />
          <Button
            size="sm"
            className="border-transparent"
            onClick={() => {
              dismiss("install");
              setHidden(true);
            }}
          >
            Not now
          </Button>
        </div>
      </Panel>
    </section>
  );
}

/** Always there in Settings, with an honest answer when this browser can't do it. */
export function InstallSetting() {
  const { way, installed } = useInstall();
  return (
    <section>
      <SectionHeading title="The app" />
      <Panel className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <p className="max-w-prose text-base leading-relaxed text-gray-700">
          {installed
            ? "You're using SquadUp as an app on this device."
            : way
              ? WHY
              : "This browser isn't offering to install SquadUp. Either it already is, or it can't: Chrome or Edge can on a computer or Android, and Safari on an iPhone or iPad."}
        </p>
        {way && <InstallButton label="Install SquadUp" />}
      </Panel>
    </section>
  );
}
