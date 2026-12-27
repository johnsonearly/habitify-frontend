import { useState } from "react";
import { Ellipsis } from "lucide-react";

import Avatar from "../dashboard/ui/Avatar";
import Button from "../dashboard/ui/Button";
import Pill from "../dashboard/ui/Pill";
import { blockMember, removeMember, reportMember } from "../../api/services/squads.service";
import { useSquadActions } from "../../hooks/useSquads";
import type { ReportReason, SquadMember as SquadMemberType } from "../../types";

interface Props {
  squadId: string;
  member: SquadMemberType;
  /** The signed-in user started this squad. */
  canRemove: boolean;
}

const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: "UNKIND", label: "They're being unkind" },
  { value: "INAPPROPRIATE", label: "Something inappropriate" },
  { value: "SPAM", label: "Spam" },
  { value: "OTHER", label: "Something else" },
];

type Step = "closed" | "choose" | "remove" | "block" | "report";

export default function SquadMember({ squadId, member, canRemove }: Props) {
  const { last7Days, name } = member;
  const [step, setStep] = useState<Step>("closed");
  const { run, isPending } = useSquadActions();

  const details = [
    member.habitTitle,
    last7Days && last7Days.planned > 0 && `${last7Days.completed} of ${last7Days.planned} this past week`,
  ].filter(Boolean);

  const confirm = (question: string, label: string, action: () => Promise<unknown>) => (
    <>
      <p className="w-full text-sm text-gray-700">{question}</p>
      <Button size="sm" disabled={isPending} onClick={action}>
        {label}
      </Button>
      <Button size="sm" className="border-transparent" onClick={() => setStep("closed")}>
        Cancel
      </Button>
    </>
  );

  return (
    <li className="px-4 py-4 sm:px-6">
      <div className="flex items-center gap-3.5">
        <Avatar initials={member.initials} size="md" highlight={member.currentUser} />

        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-gray-900">{member.currentUser ? "You" : name}</p>
          {details.length > 0 && <p className="mt-0.5 text-sm text-gray-600 [overflow-wrap:anywhere]">{details.join(" · ")}</p>}
        </div>

        {member.sharing ? (
          <Pill tone={member.checkedInToday ? "green" : "gray"}>{member.checkedInToday ? "Checked in" : "Not yet"}</Pill>
        ) : (
          <span className="shrink-0 text-sm text-gray-500">Keeping it private</span>
        )}

        {!member.currentUser && (
          <button
            type="button"
            onClick={() => setStep(step === "closed" ? "choose" : "closed")}
            aria-expanded={step !== "closed"}
            aria-label={`Options for ${name}`}
            className="-mr-2 cursor-pointer rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-700 focus-visible:outline-2 focus-visible:outline-green-600"
          >
            <Ellipsis size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      {step !== "closed" && (
        <div className="mt-3 flex flex-wrap items-center gap-2 sm:pl-13">
          {step === "choose" && (
            <>
              {canRemove && (
                <Button size="sm" onClick={() => setStep("remove")}>
                  Remove from squad
                </Button>
              )}
              <Button size="sm" onClick={() => setStep("block")}>
                Block
              </Button>
              <Button size="sm" onClick={() => setStep("report")}>
                Report
              </Button>
            </>
          )}
          {step === "remove" &&
            confirm(`Remove ${name}? The invite link changes too, so they can't rejoin with the old one.`, "Remove", () =>
              run(() => removeMember(squadId, member.id), `${name} is no longer in this squad.`),
            )}
          {step === "block" &&
            confirm(`Block ${name}? You won't see each other here, and we won't match you again.`, "Block", () =>
              run(() => blockMember(squadId, member.id), `${name} is blocked.`),
            )}
          {step === "report" && (
            <>
              <p className="w-full text-sm text-gray-700">What's wrong? This also blocks {name}. They aren't told.</p>
              {REPORT_REASONS.map(({ value, label }) => (
                <Button
                  key={value}
                  size="sm"
                  disabled={isPending}
                  onClick={() => run(() => reportMember(squadId, member.id, value), `Reported, and ${name} is blocked.`)}
                >
                  {label}
                </Button>
              ))}
              <Button size="sm" className="border-transparent" onClick={() => setStep("closed")}>
                Cancel
              </Button>
            </>
          )}
        </div>
      )}
    </li>
  );
}
