import type { ReactNode } from "react";

/** A short explanation behind a small link, for whoever wants it. */
export default function MoreInfo({ question, children, className = "" }: { question: string; children: ReactNode; className?: string }) {
  return (
    <details className={`text-sm text-gray-600 ${className}`}>
      <summary className="w-fit cursor-pointer rounded py-0.5 font-medium text-gray-500 underline-offset-4 hover:text-gray-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 pointer-coarse:py-2">
        {question}
      </summary>
      <div className="mt-1.5 max-w-prose leading-relaxed">{children}</div>
    </details>
  );
}
