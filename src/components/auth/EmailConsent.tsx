import { useQuery } from "@tanstack/react-query";

import { getEmailSender } from "../../api/services/email.service";
import { queryKeys } from "../../hooks/queryKeys";
import { SIGN_UP_WORDING } from "../../utils/emailConsent";

/**
 * Optional, and never ticked for them. It is only there when the server can send these emails, because whoever asks has to
 * say who they are and where they can be reached. The request gives up quickly, so the box can't appear under someone's finger.
 */
export default function EmailConsent({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  const { data: sender } = useQuery({ queryKey: queryKeys.emailSender, queryFn: getEmailSender, retry: false, staleTime: Infinity });
  if (!sender?.canAgree) return null;
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-zinc-700">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-green-600" />
        {SIGN_UP_WORDING}
      </label>
      <p className="mt-1.5 pl-8 text-xs leading-relaxed text-zinc-600 [overflow-wrap:anywhere]">
        Optional. You can change your mind in Settings. Sent by {sender.name}, {sender.postalAddress}
        {sender.contact && `, ${sender.contact}`}.
      </p>
    </div>
  );
}
