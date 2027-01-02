import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { refusalOf } from "../api/errors";
import { resetPassword } from "../api/services/account.service";
import AccountPage, { fieldClass, submitClass } from "../components/auth/AccountPage";
import { useLinkToken } from "../hooks/useLinkToken";
import TransitionLink from "../layout/TransitionLink";

/** Where the link in the email about a forgotten password leads. */
export default function ResetPasswordPage() {
  const token = useLinkToken();
  const [password, setPassword] = useState("");
  const [isShown, setIsShown] = useState(false);
  const save = useMutation({ mutationFn: () => resetPassword(token, password) });

  if (save.isSuccess) {
    return (
      <AccountPage title="Your password is changed">
        <p role="status" className="mt-3 text-base leading-relaxed text-zinc-600">
          Sign in with the new one. Other devices have to do that, too.
        </p>
        <TransitionLink to="/signin" className={`mt-6 ${submitClass}`}>
          Sign in
        </TransitionLink>
      </AccountPage>
    );
  }
  if (!token) {
    return (
      <AccountPage title="This link isn't complete">
        <p className="mt-3 text-base leading-relaxed text-zinc-600">Open it from the email again, or ask for a new one.</p>
        <TransitionLink to="/forgot-password" className={`mt-6 ${submitClass}`}>
          Ask for a new link
        </TransitionLink>
      </AccountPage>
    );
  }
  return (
    <AccountPage title="Set a new password">
      <form
        className="mt-3 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        <div>
          <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-zinc-600">
            New password
          </label>
          <input
            id="password"
            type={isShown ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            aria-describedby="password-hint"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldClass}
          />
          <div className="mt-1.5 flex items-center justify-between gap-4">
            <p id="password-hint" className="text-xs text-zinc-600">
              At least 8 characters.
            </p>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-zinc-700">
              <input type="checkbox" checked={isShown} onChange={(e) => setIsShown(e.target.checked)} className="h-4 w-4 accent-green-600" />
              Show it
            </label>
          </div>
        </div>
        {save.error && (
          <p role="alert" className="text-sm leading-relaxed text-red-600">
            {refusalOf(save.error)}{" "}
            <TransitionLink to="/forgot-password" className="font-semibold underline">
              Ask for a new link
            </TransitionLink>
          </p>
        )}
        <button type="submit" disabled={save.isPending} className={submitClass}>
          {save.isPending ? "Saving..." : "Save new password"}
        </button>
      </form>
    </AccountPage>
  );
}
