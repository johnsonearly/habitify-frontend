import type { ReactNode } from "react";

interface Props {
  title: string;
  value: string | number;
  subValue?: string | number; // e.g. active habits total for ratio
  icon?: ReactNode;
  description?: string;
  trend?: {
    label: string;
    isPositive?: boolean;
  };
  accentColor?: "green" | "emerald" | "blue" | "indigo" | "amber";
}

const colorStyles = {
  emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
  green: "bg-green-50 text-green-600 border-green-100",
  blue: "bg-blue-50 text-blue-600 border-blue-100",
  indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
  amber: "bg-amber-50 text-amber-600 border-amber-100",
};

export default function StatCard({
  title,
  value,
  subValue,
  icon,
  description,
  trend,
  accentColor = "emerald",
}: Props) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gray-200 hover:shadow-md">
      {/* Optional top accent border blur glow */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            {title}
          </p>

          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold tracking-tight text-gray-900">
              {value}
            </span>

            {/* Display / activeHabits when subValue is provided */}
            {subValue !== undefined && (
              <span className="text-lg font-medium text-gray-400">
                / {subValue}
              </span>
            )}
          </div>
        </div>

        {/* Optional Icon Container */}
        {icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${colorStyles[accentColor]}`}
          >
            {icon}
          </div>
        )}
      </div>

      {/* Footer / Subtext / Trend */}
      {(description || trend) && (
        <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3 text-xs">
          {description && (
            <span className="font-medium text-gray-500">{description}</span>
          )}

          {trend && (
            <span
              className={`font-semibold ${
                trend.isPositive !== false ? "text-emerald-600" : "text-rose-500"
              }`}
            >
              {trend.label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}