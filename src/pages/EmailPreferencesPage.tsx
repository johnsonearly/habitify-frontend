import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import Button from "../components/dashboard/ui/Button";
import Panel from "../components/dashboard/ui/Panel";
import { buttonClass } from "../components/dashboard/ui/buttonStyles";
import { Row, Switch } from "../components/settings/fields";
import { toApiError } from "../api/errors";
import { openEmailPreferences, saveOpenEmailPreferences, type EmailLink } from "../api/services/email.service";
import type { EmailChoices, EmailLinkPreferences } from "../types";
import { EMAIL_CHOICES } from "../utils/emailConsent";

/** Where the links at the bottom of every email lead. It works without signing in: the link says whose choices these are. */
export default function EmailPreferencesPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const from = params.get("from") ?? undefined;
  const [now, setNow] = useState<EmailLinkPreferences | null>(null);
  const [problem, setProblem] = useState<"link" | "connection" | null>(token ? null : "link");
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    const link: EmailLink = { token, from };
    openEmailPreferences(link).then(setNow, (error) => setProblem(toApiError(error).kind === "network" || toApiError(error).kind === "server" ? "connection" : "link"));
  }, [token, from]);

  const save = async (changes: Partial<EmailChoices> & { notMine?: boolean }, message: string) => {
    setBusy(true);
    setSaid("");
    try {
      setNow(await saveOpenEmailPreferences({ token, from }, changes));
      setSaid(message);
    } catch {
      setSaid("That wasn't saved. Check your connection and try again.");
    }
    setBusy(false);
  };

  const about = EMAIL_CHOICES.find(({ group }) => group === now?.about);

  return (
    <div className="min-h-dvh bg-canvas px-5 py-10 text-gray-900 sm:py-16">
      <main className="mx-auto max-w-xl">
        <Link to="/" className="text-xl font-bold tracking-tight">
          Squad<span className="text-green-600">Up</span>
        </Link>
        <h1 className="mt-8 text-2xl font-extrabold tracking-tight sm:text-3xl">Your emails</h1>

        {problem ? (
          <div className="mt-4 space-y-5 text-base leading-relaxed text-gray-700">
            <p>{problem === "link" ? "This link isn't complete or doesn't work any more. Open it from the email again, or sign in and go to Settings." : "We can't reach SquadUp right now. Check your connection, then reload this page."}</p>
            <Link to="/settings" className={buttonClass("secondary")}>
              Go to Settings
            </Link>
          </div>
        ) : !now ? (
          <p role="status" className="mt-4 text-base text-gray-600">
            Getting your choices...
          </p>
        ) : (
          <>
            <p className="mt-2 text-base text-gray-600">For {now.email}</p>
            <p role="status" className={said ? "mt-5 rounded-2xl bg-green-50 p-4 font-medium text-green-900" : ""}>
              {said}
            </p>
            {now.blocked ? (
              <p className="mt-5 text-base leading-relaxed text-gray-700">Nothing is sent to this address any more.</p>
            ) : (
              <>
                {about && now[about.key] && (
                  <Panel className="mt-6 p-5 sm:p-6">
                    <h2 className="text-lg font-bold">Unsubscribe from “{about.title}”?</h2>
                    <p className="mt-1 text-sm leading-relaxed text-gray-600">You won't get these any more. Your account and your habits stay as they are.</p>
                    <Button variant="primary" className="mt-4" disabled={busy} onClick={() => void save({ [about.key]: false }, `You're unsubscribed from “${about.title}”.`)}>
                      Unsubscribe
                    </Button>
                  </Panel>
                )}
                <Panel className="mt-6 divide-y divide-gray-100">
                  {EMAIL_CHOICES.filter(({ key, commercial }) => now[key] || (key !== "reminders" && (now.canAgree || !commercial))).map(({ key, title, wording }) => (
                    <Row
                      key={key}
                      title={title}
                      description={key === "reminders" ? `${wording} You can switch these on again in Settings.` : wording}
                      control={<Switch label={title} checked={now[key]} onChange={(on) => !busy && void save({ [key]: on }, on ? `“${title}” is on.` : `“${title}” is off.`)} />}
                    />
                  ))}
                </Panel>
                <p className="mt-5 text-sm leading-relaxed text-gray-600">
                  Messages about your account itself always arrive.{" "}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void save({ notMine: true }, "Thanks for telling us. We won't write to this address again.")}
                    className="cursor-pointer rounded font-medium underline underline-offset-4 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
                  >
                    I never signed up. Stop everything to this address
                  </button>
                </p>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
