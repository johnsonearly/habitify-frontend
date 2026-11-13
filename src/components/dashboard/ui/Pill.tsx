import type { ReactNode } from "react";

interface Props {
  tone?: "green" | "gray";
  children: ReactNode;
}

// Same tag style as the homepage badges.
export default function Pill({ tone = "green", children }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        tone === "green" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
      }`}
    >
      {children}
    </span>
  );
}
