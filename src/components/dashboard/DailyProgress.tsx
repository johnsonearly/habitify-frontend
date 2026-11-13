import ProgressBar from "./ui/ProgressBar";

interface Props {
  done: number;
  total: number;
}

const MAX_SEGMENTS = 10;

/** One segment per habit, so finishing each one visibly moves the day forward. */
export default function DailyProgress({ done, total }: Props) {
  if (total === 0) return null;
  if (total > MAX_SEGMENTS) return <ProgressBar value={done} max={total} className="h-2" />;

  return (
    <div
      role="progressbar"
      aria-label="Habits done today"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      className="flex gap-1.5"
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-2 flex-1 rounded-full transition-colors duration-500 ${i < done ? "bg-green-600" : "bg-gray-200"}`}
        />
      ))}
    </div>
  );
}
