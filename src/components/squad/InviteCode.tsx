import toast from "react-hot-toast";

import Button from "../dashboard/ui/Button";

interface Props {
  code: string;
}

export default function InviteCode({ code }: Props) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/squad?code=${code}`);
      toast.success("Link copied. Send it to someone who'd join you.");
    } catch {
      toast.error("Couldn't copy. Select the code and copy it manually.");
    }
  };

  return (
    <div className="flex items-center gap-3">
      <p className="text-sm text-gray-600">
        Invite code <span className="ml-1 font-mono text-base font-semibold text-gray-900">{code}</span>
      </p>
      <Button size="sm" onClick={copy}>
        Copy link
      </Button>
    </div>
  );
}
