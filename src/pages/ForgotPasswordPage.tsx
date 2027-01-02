import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { refusalOf } from "../api/errors";
import { forgotPassword } from "../api/services/account.service";
import AccountPage, { fieldClass, submitClass } from "../components/auth/AccountPage";
import TransitionLink from "../layout/TransitionLink";

export default function ForgotPasswordPage() {
  const [login, setLogin] = useState("");
  const ask = useMutation({ mutationFn: forgotPassword });

  return (
    <AccountPage title={ask.isSuccess ? "Check your inbox" : "Forgot your password?"}>
      {ask.isSuccess ? (
        <div role="status" className="mt-3 space-y-4 text-base leading-relaxed text-zinc-600 [overflow-wrap:anywhere]">
          <p>If there's an account for “{ask.variables}”, an email is on its way with a link that works for an hour.</p>
          <p>Nothing there after a few minutes? Look in your spam folder.</p>
          <button type="button" onClick={() => ask.reset()} className="cursor-pointer font-semibold text-green-700 hover:underline">
            Try again
          </button>
        </div>
      ) : (
        <form
          className="mt-3 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            ask.mutate(login.trim());
          }}
        >
          <p className="text-base leading-relaxed text-zinc-600">We'll email you a link to set a new one.</p>
          <div>
            <label htmlFor="login" className="mb-1.5 block text-xs font-medium text-zinc-600">
              Username or email
            </label>
            <input id="login" name="username" required maxLength={254} autoComplete="username" autoCapitalize="none" value={login} onChange={(e) => setLogin(e.target.value)} className={fieldClass} />
          </div>
          {ask.error && (
            <p role="alert" className="text-sm text-red-600">
              {refusalOf(ask.error)}
            </p>
          )}
          <button type="submit" disabled={ask.isPending || !login.trim()} className={submitClass}>
            {ask.isPending ? "Sending..." : "Email me a link"}
          </button>
        </form>
      )}
      <p className="mt-8 text-sm text-zinc-600">
        <TransitionLink to="/signin" className="font-semibold text-green-700 hover:underline">
          Back to sign in
        </TransitionLink>
      </p>
    </AccountPage>
  );
}
