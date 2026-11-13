import type { HTMLAttributes } from "react";

// Same surface language as the homepage cards: white, soft border, generous radius.
export default function Panel({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-2xl border border-gray-100 bg-white ${className}`} {...props} />;
}
