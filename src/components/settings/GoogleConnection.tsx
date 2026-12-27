import { useState } from "react";
import toast from "react-hot-toast";

import GoogleLogo from "../auth/GoogleLogo";
import Button from "../dashboard/ui/Button";
import Panel from "../dashboard/ui/Panel";
import SectionHeading from "../dashboard/ui/SectionHeading";
import { toApiError } from "../../api/errors";
import { connectGoogle } from "../../api/services/user.service";
import { useSignInProviders, useUser } from "../../hooks/useUser";

/** Lets someone who signed up with a password also sign in with Google. */
export default function GoogleConnection() {
  const { google } = useSignInProviders();
  const { user } = useUser();
  const [leaving, setLeaving] = useState(false);
  if (!google || !user) return null;

  const connect = async () => {
    setLeaving(true);
    try {
      await connectGoogle();
    } catch (error) {
      toast.error(toApiError(error).message);
      setLeaving(false);
    }
  };

  return (
    <section>
      <SectionHeading title="Signing in" />
      <Panel className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <p className="flex items-center gap-3 text-base text-gray-700">
          <GoogleLogo />
          {user.googleConnected ? "You can sign in with Google." : "Connect Google to sign in without a password."}
        </p>
        {!user.googleConnected && (
          <Button disabled={leaving} onClick={connect}>
            {leaving ? "Opening Google..." : "Connect Google"}
          </Button>
        )}
      </Panel>
    </section>
  );
}
