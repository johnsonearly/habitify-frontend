import { useEffect, useRef, useState } from "react";

import { describeTimeLeft, timeLeft } from "../../utils/events";

interface Props {
  to: Date;
  /** "Ends in" */
  label: string;
  /** When it reaches zero: time to ask the backend what's next. */
  onZero: () => void;
  /** "line" is a sentence, for where there is little room. */
  size?: "lg" | "sm" | "line";
  /** The large one always has its label. */
  showLabel?: boolean;
}

export default function Countdown({ to, label, onZero, size = "lg", showLabel = size === "lg" }: Props) {
  const [now, setNow] = useState(() => new Date());
  const left = timeLeft(to, now);
  const over = left === null;
  const target = to.getTime();
  const zero = useRef(onZero);
  useEffect(() => {
    zero.current = onZero;
  });

  useEffect(() => {
    if (over) {
      zero.current();
      return;
    }
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [over, target]);

  if (!left) return null;
  if (size === "line") {
    return (
      <p role="timer" className="text-sm font-semibold text-sky">
        {label} {describeTimeLeft(left)}
      </p>
    );
  }
  const units = [
    { value: left.days, unit: "days" },
    { value: left.hours, unit: "hrs" },
    { value: left.minutes, unit: "min" },
    { value: left.seconds, unit: "sec" },
  ];
  const big = size === "lg";
  return (
    <div role="timer" aria-label={`${label} ${describeTimeLeft(left)}`}>
      {showLabel && <p aria-hidden="true" className="mb-2 font-semibold text-sky">{label}</p>}
      <div aria-hidden="true" className="flex items-end gap-2">
        {units.map(({ value, unit }) => (
          <span key={unit} className={`flex flex-col items-center rounded-lg bg-dusk ${big ? "w-17 py-2.5 sm:w-20" : "w-12 py-1.5"}`}>
            <span className={`font-game tabular-nums leading-none text-white ${big ? "text-3xl sm:text-4xl" : "text-lg"}`}>{String(value).padStart(2, "0")}</span>
            <span className={`font-semibold text-sky ${big ? "mt-1.5 text-xs" : "mt-1 text-[11px]"}`}>{unit}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
