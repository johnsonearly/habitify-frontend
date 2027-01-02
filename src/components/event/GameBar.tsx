interface Props {
  done: number;
  goal: number;
  label: string;
  /** The colour of the filled steps. */
  fill?: string;
}

/** More steps than this are too thin to count, so they become one bar. */
const MOST_STEPS = 12;

/** One step for each thing to do, so how far there is to go can be seen at a glance. */
export default function GameBar({ done, goal, label, fill = "bg-lime" }: Props) {
  const reached = Math.min(done, goal);
  const steps = goal > MOST_STEPS ? 1 : goal;
  const filled = (i: number) => (steps === goal ? (i < reached ? 1 : 0) : reached / goal);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={reached} aria-valuetext={`${reached} of ${goal}`} className="flex h-6 gap-1 rounded-lg bg-night p-1">
      {Array.from({ length: steps }, (_, i) => (
        <span key={i} className="relative flex-1 overflow-hidden rounded bg-dusk">
          <span
            className={`absolute inset-0 origin-left transition-transform duration-700 ease-out motion-reduce:transition-none ${fill}`}
            style={{ transform: `scaleX(${filled(i)})`, transitionDelay: `${Math.min(i, 6) * 60}ms` }}
          />
        </span>
      ))}
    </div>
  );
}
