import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import Button from "../dashboard/ui/Button";
import LoadError from "../dashboard/ui/LoadError";
import Panel from "../dashboard/ui/Panel";
import Select from "../dashboard/ui/Select";
import { Row, Switch } from "../settings/fields";
import { KINDS, STATES, describeAdminAction, formatWhen, kindTitle } from "./words";
import { queryError, refusalOf } from "../../api/errors";
import {
  getAdminActions, getAutomaticEmails, getEmailOverview, getEmailPreferences, getEmailRecords, getWebhookProblems, retryEmail, sendTestEmail, switchAutomaticEmail,
} from "../../api/services/email.service";
import { queryKeys } from "../../hooks/queryKeys";
import type { EmailKind, EmailRecord, EmailState } from "../../types";

const ALL = queryKeys.adminEmail;
/** While something is on its way the numbers move. */
const MOVING_MS = 10_000;

const Loading = () => <p role="status">One moment...</p>;
const Problem = ({ query }: { query: { data: unknown; error: unknown; refetch: () => unknown } }) => (
  <Panel>
    <LoadError title="We couldn't load this" error={queryError(query)!} onRetry={() => void query.refetch()} />
  </Panel>
);

/* ---------- Overview ---------- */

export function Overview() {
  const query = useQuery({ queryKey: [...ALL, "overview"], queryFn: getEmailOverview, refetchInterval: MOVING_MS });
  if (!query.data) return query.error ? <Problem query={query} /> : <Loading />;
  const { sender, webhook, counts } = query.data;
  const todo = [
    ...sender.missing.map((name) => `Set ${name} on the server.`),
    ...(sender.hasMailingAddress ? [] : ["Set EMAIL_MAILING_ADDRESS. Until then, achievement and squad emails are held back, and nobody is asked to agree to them."]),
    ...(sender.hasWebhook ? [] : ["Set EMAIL_WEBHOOK_SECRET, so the provider can report what arrived and what bounced."]),
  ];
  return (
    <div className="space-y-10">
      <Panel className="p-5 sm:p-6">
        <h2 className="text-lg font-bold tracking-tight">{sender.ready ? "Emails are set up" : "Emails aren't set up yet"}</h2>
        {sender.ready && (
          <p className="mt-1 text-gray-700 [overflow-wrap:anywhere]">
            From {sender.from}, through {sender.provider}.{sender.replyTo && ` Replies go to ${sender.replyTo}.`} Only a test that arrives proves that it works.
          </p>
        )}
        {sender.problem && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3.5 font-medium text-red-900">
            Nothing goes out at the moment. {sender.problem}. We keep trying, and nothing is lost.
          </p>
        )}
        {todo.length > 0 && (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-gray-700">
            {todo.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
      </Panel>

      <section>
        <h2 className="mb-4 text-lg font-bold tracking-tight">Where emails are now</h2>
        <Panel className="divide-y divide-gray-100">
          {(Object.keys(STATES) as EmailState[]).map((state) => (
            <Link
              key={state}
              to={`/admin/email/emails?state=${state}`}
              className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-gray-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-green-600"
            >
              <span>
                <span className="block font-semibold text-gray-900">{STATES[state].label}</span>
                <span className="block text-sm text-gray-600">{STATES[state].text}</span>
              </span>
              <span className="text-xl font-bold text-gray-900 tabular-nums">{(counts[state] ?? 0).toLocaleString("en")}</span>
            </Link>
          ))}
        </Panel>
        <p className="mt-3 text-sm text-gray-600">Old records are tidied away after a while, so these aren't totals for all time.</p>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-bold tracking-tight">Reports from the provider</h2>
        <Panel className="p-5 text-gray-700 sm:p-6">
          <p>{webhook.lastReport ? `The last one came on ${formatWhen(webhook.lastReport)}.` : "None yet. They start once the webhook is set up and an email has gone out."}</p>
          {webhook.refused > 0 && (
            <p className="mt-2">
              {webhook.refused.toLocaleString("en")} {webhook.refused === 1 ? "was" : "were"} refused since the server started, because the signature wasn't right
              {webhook.lastRefused && ` (last on ${formatWhen(webhook.lastRefused)})`}. If that keeps happening, check EMAIL_WEBHOOK_SECRET.
            </p>
          )}
          <WebhookProblems />
        </Panel>
      </section>

      <TestEmail isReady={sender.ready} />
    </div>
  );
}

function WebhookProblems() {
  const { data, error } = useQuery({ queryKey: [...ALL, "webhook-problems"], queryFn: getWebhookProblems });
  if (error && !data) return <p className="mt-2">We couldn't load what went wrong with them.</p>;
  if (!data?.length) return null;
  return (
    <>
      <h3 className="mt-5 font-semibold text-gray-900">Couldn't be taken in</h3>
      <ul className="mt-2 space-y-1.5 text-sm [overflow-wrap:anywhere]">
        {data.map(({ id, type, problem, at }) => (
          <li key={id}>
            {formatWhen(at)}: {type}, {problem}
          </li>
        ))}
      </ul>
    </>
  );
}

const TESTABLE = (Object.keys(KINDS) as EmailKind[]).filter((kind) => kind !== "TEST" && kind !== "NEWSLETTER").map((value) => ({ value, label: KINDS[value].title }));

/** One email to one address. There is nothing here that writes to many people. */
function TestEmail({ isReady }: { isReady: boolean }) {
  const queryClient = useQueryClient();
  const own = useQuery({ queryKey: queryKeys.emailPreferences, queryFn: getEmailPreferences });
  const [kind, setKind] = useState<EmailKind>("WELCOME");
  const [typed, setTyped] = useState<string | null>(null);
  const to = typed ?? own.data?.email ?? "";
  const test = useMutation({
    mutationFn: () => sendTestEmail(kind, to.trim()),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ALL }),
  });
  return (
    <section>
      <h2 className="mb-4 text-lg font-bold tracking-tight">Send a test</h2>
      <Panel className="p-5 sm:p-6">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            test.mutate();
          }}
        >
          <div>
            <p className="mb-1.5 text-sm font-medium text-gray-700">Email</p>
            <Select ariaLabel="Which email" wide value={kind} onChange={(value) => setKind(value as EmailKind)} options={TESTABLE} />
          </div>
          <label className="min-w-0 flex-1 basis-60 text-sm font-medium text-gray-700">
            To
            <input
              type="email"
              required
              value={to}
              onChange={(e) => setTyped(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-full border border-gray-200 bg-white px-3.5 text-base font-normal text-gray-900 outline-none focus:border-green-600 sm:text-sm"
            />
          </label>
          <Button type="submit" variant="primary" disabled={!isReady || test.isPending}>
            {test.isPending ? "Sending..." : "Send test"}
          </Button>
        </form>
        <p role="status" className="mt-3 text-sm leading-relaxed text-gray-600">
          {test.error
            ? refusalOf(test.error)
            : test.isSuccess
              ? "It's in the queue and goes out within seconds. Look in the inbox, and under Emails for what the provider says."
              : "With made-up numbers and links that don't work."}
        </p>
      </Panel>
    </section>
  );
}

/* ---------- Emails ---------- */

export function Emails() {
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const wanted = params.get("state") ?? "";
  const state = wanted in STATES ? (wanted as EmailState) : "";
  const page = Math.max(0, Number(params.get("page")) || 0);
  const query = useQuery({ queryKey: [...ALL, "records", state, page], queryFn: () => getEmailRecords(state || null, page), refetchInterval: MOVING_MS, placeholderData: keepPreviousData });
  const retry = useMutation({
    mutationFn: retryEmail,
    onSuccess: () => void toast.success("We'll try it again."),
    onError: (error) => void toast.error(refusalOf(error)),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ALL }),
  });
  const go = (next: { state?: string; page?: number }) => {
    const { state: chosen = state, page: at = 0 } = next;
    setParams({ ...(chosen && { state: chosen }), ...(at > 0 && { page: String(at) }) }, { replace: true });
  };

  return (
    <div className="space-y-5">
      <Select
        ariaLabel="Show emails that are"
        wide
        value={state || "ALL"}
        onChange={(value) => go({ state: value === "ALL" ? "" : value })}
        options={[{ value: "ALL", label: "All emails" }, ...(Object.keys(STATES) as EmailState[]).map((value) => ({ value, label: STATES[value].label }))]}
      />
      {!query.data ? (
        query.error ? <Problem query={query} /> : <Loading />
      ) : query.data.items.length === 0 ? (
        <Panel className="p-5 text-gray-700 sm:p-6">None.</Panel>
      ) : (
        <>
          <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white">
            {query.data.items.map((email) => (
              <Record key={email.id} email={email} isBusy={retry.isPending} onRetry={() => retry.mutate(email.id)} />
            ))}
          </ul>
          {query.data.pages > 1 && (
            <div className="flex items-center justify-between gap-4 text-sm text-gray-700">
              <Button size="sm" disabled={page === 0} onClick={() => go({ page: page - 1 })}>
                Newer
              </Button>
              Page {page + 1} of {query.data.pages}
              <Button size="sm" disabled={page + 1 >= query.data.pages} onClick={() => go({ page: page + 1 })}>
                Older
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Record({ email, isBusy, onRetry }: { email: EmailRecord; isBusy: boolean; onRetry: () => void }) {
  const steps = [
    `Made ${formatWhen(email.createdAt)}`,
    email.acceptedAt && `accepted ${formatWhen(email.acceptedAt)}`,
    email.delayedAt && !email.deliveredAt && `delayed since ${formatWhen(email.delayedAt)}`,
    email.deliveredAt && `delivered ${formatWhen(email.deliveredAt)}`,
    email.nextAttemptAt && `due ${formatWhen(email.nextAttemptAt)}`,
    email.attempts > 0 && `${email.attempts} failed ${email.attempts === 1 ? "try" : "tries"}`,
  ].filter(Boolean);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-semibold text-gray-900 [overflow-wrap:anywhere]">
          {kindTitle(email.kind)} <span className="font-normal text-gray-600">to {email.to}</span>
        </p>
        <p className="text-sm text-gray-600">{steps.join(", ")}</p>
        {email.problem && <p className="mt-1 text-sm text-gray-900 [overflow-wrap:anywhere]">{email.problem}</p>}
      </div>
      <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STATES[email.state].className}`}>{STATES[email.state].label}</span>
      {email.canRetry && (
        <Button size="sm" disabled={isBusy} onClick={onRetry}>
          Try again
        </Button>
      )}
    </li>
  );
}

/* ---------- Automatic emails ---------- */

export function AutomaticEmails() {
  const queryClient = useQueryClient();
  const key = [...ALL, "automatic"];
  const query = useQuery({ queryKey: key, queryFn: getAutomaticEmails });
  const turn = useMutation({
    mutationFn: ({ kind, enabled }: { kind: EmailKind; enabled: boolean }) => switchAutomaticEmail(kind, enabled),
    onSuccess: (all) => queryClient.setQueryData(key, all),
    onError: (error) => void toast.error(refusalOf(error)),
  });
  if (!query.data) return query.error ? <Problem query={query} /> : <Loading />;
  return (
    <div>
      <p className="mb-5 max-w-prose text-gray-700">
        Switched off here, nobody gets it. Switched on, people still decide for themselves in their settings. Emails about passwords and security can't be switched off.
      </p>
      <Panel className="divide-y divide-gray-100">
        {query.data.map(({ kind, enabled }) => (
          <Row
            key={kind}
            title={kindTitle(kind)}
            description={KINDS[kind]?.text ?? ""}
            control={<Switch label={kindTitle(kind)} checked={turn.isPending && turn.variables.kind === kind ? turn.variables.enabled : enabled} onChange={(on) => turn.mutate({ kind, enabled: on })} />}
          />
        ))}
      </Panel>
    </div>
  );
}

/* ---------- Log ---------- */

export function Log() {
  const query = useQuery({ queryKey: [...ALL, "actions"], queryFn: getAdminActions, staleTime: 0 });
  if (!query.data) return query.error ? <Problem query={query} /> : <Loading />;
  if (query.data.length === 0) return <Panel className="p-5 text-gray-700">Nothing yet.</Panel>;
  return (
    <Panel className="divide-y divide-gray-100">
      {query.data.map(({ at, admin, action, detail }, i) => (
        <div key={i} className="px-5 py-3.5">
          <p className="font-medium text-gray-900">{describeAdminAction(action)}</p>
          <p className="text-sm text-gray-600 [overflow-wrap:anywhere]">
            {admin}, {formatWhen(at)}
            {detail && `: ${kindTitle(detail)}`}
          </p>
        </div>
      ))}
    </Panel>
  );
}
