import type { ElementType, ReactNode } from "react";

interface Props {
  title: string;
  description?: string;
  icon?: ElementType;
  action?: ReactNode;
}

export default function EmptyState({ title, description, icon: Icon, action }: Props) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      {Icon && (
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-green-100">
          <Icon className="h-5 w-5 text-green-700" aria-hidden="true" />
        </div>
      )}
      <p className="text-base font-bold text-gray-900">{title}</p>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-gray-600">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
