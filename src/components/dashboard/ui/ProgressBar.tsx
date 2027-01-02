interface Props {
  value: number;
  max: number;
  /** Says what is measured, for screen readers. */
  label: string;
  className?: string;
}

export default function ProgressBar({ value, max, label, className = "" }: Props) {
  const percentage = max > 0 ? Math.min(Math.max((value / max) * 100, 0), 100) : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={`h-1.5 w-full overflow-hidden rounded-full bg-gray-100 ${className}`}
    >
      <div className="h-full rounded-full bg-green-600 transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${percentage}%` }} />
    </div>
  );
}
