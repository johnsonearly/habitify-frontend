import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { gameButton } from "./gameStyles";
import { sendEventFeedback } from "../../api/services/events.service";
import { queryKeys } from "../../hooks/queryKeys";
import type { EventFeedback, LiveEvent } from "../../types";

const ANSWERS: { answer: EventFeedback; label: string }[] = [
  { answer: "YES", label: "Yes, it did" },
  { answer: "A_BIT", label: "A bit" },
  { answer: "NO", label: "Not really" },
];

/** One question, once. */
export default function Feedback({ event, answer }: { event: LiveEvent; answer: EventFeedback | null }) {
  const queryClient = useQueryClient();
  const [asked] = useState(answer === null);
  const { mutate, isPending, isError, isSuccess } = useMutation({
    mutationFn: (choice: EventFeedback) => sendEventFeedback(event.id, choice),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.events }),
  });
  if (!asked) return null;
  return (
    <div className="mt-10" role="status">
      {isSuccess ? (
        <p className="text-lg font-bold">Thanks. That helps us make the next one better.</p>
      ) : (
        <>
          <p className="text-lg font-bold">Did {event.name} help you keep your habit going?</p>
          <div className="mt-4 flex flex-wrap gap-4">
            {ANSWERS.map(({ answer, label }) => (
              <button key={answer} type="button" disabled={isPending} onClick={() => mutate(answer)} className={gameButton("white", "sm")}>
                {label}
              </button>
            ))}
          </div>
          {isError && <p className="mt-3 font-semibold">That didn't arrive. Try again in a moment.</p>}
        </>
      )}
    </div>
  );
}
