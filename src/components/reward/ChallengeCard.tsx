import { Check } from "lucide-react";
import { motion } from "framer-motion";

import ProgressBar from "../dashboard/ui/ProgressBar";
import SectionHeading from "../dashboard/ui/SectionHeading";
import { formatDay } from "../../utils/date";
import { describeChallenge } from "../../utils/rewards";
import type { Challenge } from "../../types";

/** One small thing to aim for this week. Kept lighter than the habits themselves. */
export default function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const { title, text } = describeChallenge(challenge);
  const { done, target, endsOn, completed } = challenge;
  return (
    <section>
      <SectionHeading title="This week's challenge" meta={!completed && `Ends ${formatDay(endsOn)}`} />
      <div className="flex items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 font-semibold text-gray-900">
          {completed && (
            <motion.span
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-600 text-white"
            >
              <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
            </motion.span>
          )}
          <span className="min-w-0 [overflow-wrap:anywhere]">{title}</span>
        </p>
        <span className="shrink-0 text-sm tabular-nums text-gray-600">
          {Math.min(done, target)} of {target}
        </span>
      </div>
      <ProgressBar value={Math.min(done, target)} max={target} label="This week's challenge" className="mt-3 h-2" />
      <p className="mt-3 text-sm leading-relaxed text-gray-600">{text}</p>
    </section>
  );
}
