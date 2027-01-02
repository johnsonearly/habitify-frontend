import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import Button from "../dashboard/ui/Button";
import Panel from "../dashboard/ui/Panel";
import SectionHeading from "../dashboard/ui/SectionHeading";
import Select from "../dashboard/ui/Select";
import { Row, Switch, TimeInput } from "./fields";
import { queryError, refusalOf } from "../../api/errors";
import { askForConfirmation, getEmailPreferences, getEmailSender, saveEmailPreferences } from "../../api/services/email.service";
import { queryKeys } from "../../hooks/queryKeys";
import { useHabits } from "../../hooks/useHabits";
import { EMAIL_CHOICES } from "../../utils/emailConsent";
import type { EmailPreferences, ReminderFrequency } from "../../types";

const FREQUENCIES: { value: ReminderFrequency; label: string }[] = [
  { value: "EVERY_DAY", label: "Any planned day" },
  { value: "WEEKDAYS", label: "Weekdays only" },
  { value: "TWICE_A_WEEK", label: "Mondays and Thursdays" },
];

const here = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Which emails someone wants. Every change is saved right away. */
export default function EmailSettings() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: queryKeys.emailPreferences, queryFn: getEmailPreferences, retry: false });
  const save = useMutation({
    mutationFn: saveEmailPreferences,
    scope: { id: "email-preferences" },
    onSuccess: (saved) => queryClient.setQueryData(queryKeys.emailPreferences, saved),
    onError: (error) => {
      toast.error(refusalOf(error));
      void queryClient.invalidateQueries({ queryKey: queryKeys.emailPreferences });
    },
  });
  const sender = useQuery({ queryKey: queryKeys.emailSender, queryFn: getEmailSender, retry: false, staleTime: Infinity });
  const confirmation = useMutation({ mutationFn: askForConfirmation, onError: (error) => void toast.error(refusalOf(error)) });
  const { habits } = useHabits();
  const error = queryError(query);
  const ref = useRef<HTMLElement>(null);
  const isReady = !query.isPending;
  useEffect(() => {
    if (isReady && window.location.hash === "#email") ref.current?.scrollIntoView();
  }, [isReady]);

  // A backend from before there were emails has nothing to choose.
  if (query.isPending || error?.kind === "not-found") return null;
  const now = query.data;

  const change = (changes: Partial<EmailPreferences>) => save.mutate(changes);
  const wanted = { ...now, ...(save.isPending ? save.variables : {}) } as EmailPreferences;
  const going = habits.filter(({ paused }) => !paused);
  const reminderDetails = wanted.reminders && (
    <div className="mt-4 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <TimeInput key={wanted.reminderTime} label="Reminder time" value={wanted.reminderTime} onChange={(reminderTime) => change({ reminderTime, timezone: here() })} />
        <Select ariaLabel="Reminder days" wide value={wanted.reminderFrequency} onChange={(value) => change({ reminderFrequency: value as ReminderFrequency })} options={FREQUENCIES} />
      </div>
      {going.length > 1 && (
        <fieldset>
          <legend className="text-sm font-medium text-gray-700">About these habits</legend>
          <div className="mt-1.5 flex flex-wrap gap-x-5">
            {going.map(({ habitId, title }) => {
              // None chosen means all of them, now and later.
              const all = wanted.reminderHabits.length === 0;
              const on = all || wanted.reminderHabits.includes(habitId);
              const next = on ? (all ? going.map((habit) => habit.habitId) : wanted.reminderHabits).filter((id) => id !== habitId) : [...wanted.reminderHabits, habitId];
              return (
                <label key={habitId} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-gray-900 [overflow-wrap:anywhere]">
                  <input
                    type="checkbox"
                    checked={on}
                    disabled={on && next.length === 0}
                    onChange={() => change({ reminderHabits: next.length === going.length ? [] : next })}
                    className="h-4 w-4 shrink-0 accent-green-600"
                  />
                  {title}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
      {wanted.timezone && <p className="text-sm text-gray-600">Times are in {wanted.timezone.replaceAll("_", " ")}.</p>}
    </div>
  );

  return (
    <section ref={ref} id="email" className="scroll-mt-8">
      <SectionHeading title="Emails" meta={<span role="status">{save.isPending ? "Saving..." : save.isSuccess ? "Saved" : ""}</span>} />
      {error || !now ? (
        <Panel className="p-5 text-base text-gray-700 sm:p-6">{error?.message}</Panel>
      ) : (
        <>
          {now.blocked && (
            <p className="mb-4 rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
              We've stopped sending to {now.email ?? "your address"}, because an email bounced there, was reported, or someone told us the address isn't theirs.
            </p>
          )}
          {!now.available && (
            <p className="mb-4 rounded-2xl bg-gray-100 p-4 text-sm leading-relaxed text-gray-700">
              SquadUp isn't sending emails yet. What you choose here is kept for when it does.
            </p>
          )}
          {now.available && !now.blocked && !now.confirmed && now.email && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
              <p role="status" className="min-w-0 flex-1 basis-64 [overflow-wrap:anywhere]">
                {confirmation.isSuccess
                  ? `On its way to ${now.email}. Open the link in it, then come back here.`
                  : `Is ${now.email} your address? Confirm it, so we can help you back in if you lose your password.`}
              </p>
              {!confirmation.isSuccess && (
                <Button size="sm" disabled={confirmation.isPending} onClick={() => confirmation.mutate()}>
                  {confirmation.isPending ? "Sending..." : "Email me the link"}
                </Button>
              )}
            </div>
          )}
          <Panel className="divide-y divide-gray-100">
            {EMAIL_CHOICES.map(({ key, title, wording, commercial }) => {
              const isLocked = commercial && !now.canAgree && !wanted[key];
              return (
                <Row
                  key={key}
                  title={title}
                  description={wording}
                  control={
                    isLocked ? (
                      <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">Not yet</span>
                    ) : (
                      <Switch label={`${title} by email`} checked={wanted[key]} onChange={(on) => change({ [key]: on, ...(key === "reminders" && on && { timezone: here() }) })} />
                    )
                  }
                >
                  {key === "reminders" && reminderDetails}
                </Row>
              );
            })}
          </Panel>
          {now.canAgree && sender.data && (
            <p className="mt-3 text-sm leading-relaxed text-gray-600 [overflow-wrap:anywhere]">
              Achievements and squad emails only come if you switch them on{!now.confirmed && " and confirm your address"}. Every email has a link to stop them. Sent by {sender.data.name}, {sender.data.postalAddress}
              {sender.data.contact && `, ${sender.data.contact}`}.
            </p>
          )}
          <h3 className="mt-6 mb-3 font-semibold text-gray-900">Always on</h3>
          <Panel>
            <Row
              title="Your account and its security"
              description={`Your welcome, confirming your address, new passwords and changes to how you sign in.${now.email ? ` They go to ${now.email}.` : ""}`}
              control={<span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">Needed</span>}
            />
          </Panel>
        </>
      )}
    </section>
  );
}
