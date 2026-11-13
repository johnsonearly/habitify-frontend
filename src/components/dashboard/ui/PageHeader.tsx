import type { ReactNode } from "react";

interface Props {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  action?: ReactNode;
}

export default function PageHeader({ title, subtitle, eyebrow, action }: Props) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-sm font-medium text-green-700">{eyebrow}</p>}
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-2 text-base leading-relaxed text-gray-600">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
