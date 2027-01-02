import { useMutation, useQueryClient } from "@tanstack/react-query";

import { refusalOf } from "../api/errors";
import { confirmEmail } from "../api/services/account.service";
import AccountPage, { submitClass } from "../components/auth/AccountPage";
import { queryKeys } from "../hooks/queryKeys";
import { useLinkToken } from "../hooks/useLinkToken";
import TransitionLink from "../layout/TransitionLink";

/** It waits for a tap, because some mail programs open every link by themselves to check it. */
export default function ConfirmEmailPage() {
  const token = useLinkToken();
  const queryClient = useQueryClient();
  const confirm = useMutation({
    mutationFn: () => confirmEmail(token),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.emailPreferences }),
  });

  if (confirm.isSuccess) {
    return (
      <AccountPage title="Your address is confirmed">
        <p role="status" className="mt-3 text-base leading-relaxed text-zinc-600">
          Thanks! If you ever lose your password, we can help you back in.
        </p>
        <TransitionLink to="/dashboard" className={`mt-6 ${submitClass}`}>
          Go to SquadUp
        </TransitionLink>
      </AccountPage>
    );
  }
  return (
    <AccountPage title={token ? "Confirm your address" : "This link isn't complete"}>
      <p className="mt-3 text-base leading-relaxed text-zinc-600">
        {token ? "Did you sign up for SquadUp with this email address?" : "Open it from the email again. You can also get a new one in Settings, under Emails."}
      </p>
      {confirm.error && (
        <p role="alert" className="mt-4 text-sm leading-relaxed text-red-600">
          {refusalOf(confirm.error)} You can do that in Settings, under Emails.
        </p>
      )}
      {token && !confirm.error ? (
        <button type="button" disabled={confirm.isPending} onClick={() => confirm.mutate()} className={`mt-6 ${submitClass}`}>
          {confirm.isPending ? "Confirming..." : "Yes, it's mine"}
        </button>
      ) : (
        <TransitionLink to="/settings" className={`mt-6 ${submitClass}`}>
          Go to Settings
        </TransitionLink>
      )}
    </AccountPage>
  );
}
