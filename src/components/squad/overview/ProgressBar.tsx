interface ProgressBarProps {
  value: number;
  max: number;
}

export default function ProgressBar({
  value,
  max,
}: ProgressBarProps) {
  const percentage = (value / max) * 100;

  return (
    <div className="w-full h-2 rounded-full bg-white overflow-hidden">
      <div
        className="h-full rounded-full bg-emerald-500 transition-all duration-300"
        style={{
          width: `${percentage}%`,
        }}
      />
    </div>
  );
}