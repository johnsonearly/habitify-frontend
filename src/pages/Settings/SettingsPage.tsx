import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Button from "../../components/dashboard/ui/Button";
import { buttonClass } from "../../components/dashboard/ui/buttonStyles";
import LoadError from "../../components/dashboard/ui/LoadError";
import PageHeader from "../../components/dashboard/ui/PageHeader";
import Panel from "../../components/dashboard/ui/Panel";
import SectionHeading from "../../components/dashboard/ui/SectionHeading";
import Select from "../../components/dashboard/ui/Select";
import { InstallSetting } from "../../components/app/InstallApp";
import GoogleConnection from "../../components/settings/GoogleConnection";
import EmailSettings from "../../components/settings/EmailSettings";
import { Row, Switch, TimeInput } from "../../components/settings/fields";
import BrowserNotifications from "../../components/settings/BrowserNotifications";
import { toApiError } from "../../api/errors";
import { useNotificationPreferences } from "../../hooks/useNotifications";
import { useUser } from "../../hooks/useUser";
import { useDashboardOutlet } from "../../layout/dashboardOutlet";
import { WEEK } from "../../utils/plan";
import { currentUsername } from "../../utils/session";
import type { DayOfWeek, NotificationPreferences } from "../../types";

export default function SettingsPage() {
  const navigate = useNavigate();
  const { signOut } = useDashboardOutlet();
  const { user } = useUser();
  const { preferences, error, refetch, save, isSaving } = useNotificationPreferences();

  const renderBody = () => {
    if (error) {
      return (
        <Panel>
          <LoadError title="We couldn't load your settings" error={error} onRetry={refetch} />
        </Panel>
      );
    }
    if (!preferences) return <p className="text-base text-gray-600">Getting your settings...</p>;
    return (
      <>
        <section>
          <SectionHeading title="On this browser" />
          <BrowserNotifications publicKey={preferences.pushPublicKey} />
        </section>
        <PreferencesForm initial={preferences} onSave={save} isSaving={isSaving} />
      </>
    );
  };

  return (
    <div className="max-w-3xl space-y-10">
      <PageHeader title="Settings" subtitle="You decide what SquadUp tells you, and when." />
      {renderBody()}
      <EmailSettings />
      <InstallSetting />
      <section>
        <SectionHeading title="Help" />
        <Panel className="p-5 sm:p-6">
          <p className="max-w-prose text-base leading-relaxed text-gray-700">
            A short tour points out what's what on your dashboard. You can also read the introduction again, or try things out
            on sample habits.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button onClick={() => navigate("/dashboard", { state: { tour: true } })}>Take the tour</Button>
            <Button onClick={() => navigate("/welcome")}>Read the introduction</Button>
            <Button onClick={() => navigate("/explore")}>Try the sample</Button>
          </div>
        </Panel>
      </section>
      <GoogleConnection />
      {user?.admin && (
        <section>
          <SectionHeading title="Admin" />
          <Panel className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <p className="text-base text-gray-700">Which emails go out, whether they arrive, and what went wrong.</p>
            <Link to="/admin/email" className={buttonClass("secondary")}>
              Open emails
            </Link>
          </Panel>
        </section>
      )}
      <p className="text-sm text-gray-600">
        You're signed in as <strong className="font-semibold text-gray-900">{currentUsername()}</strong>.
      </p>
      {/* On larger screens this is in the sidebar. */}
      <Button className="md:hidden" onClick={signOut}>
        Sign out
      </Button>
    </div>
  );
}

type Toggle = "habitReminders" | "missedSessions" | "progress" | "weeklyReview" | "squad";

const TOGGLES: { key: Toggle; title: string; description: string }[] = [
  { key: "habitReminders", title: "Habit reminders", description: "One reminder per session, for habits where you set one." },
  { key: "missedSessions", title: "After a missed session", description: "A gentle note the next morning, at most once a week." },
  { key: "progress", title: "Milestones", description: "When a habit reaches 10, 25, 50... full sessions." },
  { key: "weeklyReview", title: "Weekly review", description: "When your week is ready to look back on." },
  { key: "squad", title: "Squad", description: "When someone encourages you or your squad reaches its weekly goal." },
];

// Sunday first: the usual day to look back on a week.
const REVIEW_DAYS = [WEEK[6], ...WEEK.slice(0, 6)];

interface FormProps {
  initial: NotificationPreferences;
  onSave: (preferences: NotificationPreferences) => Promise<unknown>;
  isSaving: boolean;
}

function PreferencesForm({ initial, onSave, isSaving }: FormProps) {
  const [draft, setDraft] = useState(initial);
  const change = (changes: Partial<NotificationPreferences>) => setDraft((current) => ({ ...current, ...changes }));
  const quiet = draft.quietFrom !== null && draft.quietTo !== null;
  const changed = JSON.stringify(draft) !== JSON.stringify(initial);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await onSave(draft);
      toast.success("Settings saved.");
    } catch (error) {
      toast.error(toApiError(error).message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <SectionHeading title="What to tell me about" />
      <Panel className="divide-y divide-gray-100">
        {TOGGLES.map(({ key, title, description }) => (
          <Row
            key={key}
            title={title}
            description={description}
            control={<Switch label={title} checked={draft[key]} onChange={(on) => change({ [key]: on })} />}
          >
            {key === "weeklyReview" && draft.weeklyReview && (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Select
                  ariaLabel="Review day"
                  value={draft.reviewDay}
                  onChange={(day) => change({ reviewDay: day as DayOfWeek })}
                  options={REVIEW_DAYS}
                />
                <TimeInput label="Review time" value={draft.reviewTime} onChange={(reviewTime) => change({ reviewTime })} />
              </div>
            )}
          </Row>
        ))}
        <Row
          title="Quiet hours"
          description="Nothing pops up between these times. It waits for you in the app."
          control={
            <Switch
              label="Quiet hours"
              checked={quiet}
              onChange={(on) => change(on ? { quietFrom: "22:00", quietTo: "07:00" } : { quietFrom: null, quietTo: null })}
            />
          }
        >
          {quiet && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-gray-600">
              From
              <TimeInput label="Quiet from" value={draft.quietFrom!} onChange={(quietFrom) => change({ quietFrom })} />
              to
              <TimeInput label="Quiet until" value={draft.quietTo!} onChange={(quietTo) => change({ quietTo })} />
            </div>
          )}
        </Row>
      </Panel>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Button type="submit" variant="primary" disabled={!changed || isSaving}>
          {isSaving ? "Saving..." : "Save settings"}
        </Button>
        <p className="text-sm text-gray-600">Times follow where you are now: {draft.timezone.replaceAll("_", " ")}.</p>
      </div>
    </form>
  );
}
