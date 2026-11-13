import type { ReactNode } from "react";

interface Props {
  title: string;
  meta?: ReactNode;
}

export default function SectionHeading({ title, meta }: Props) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-lg font-bold tracking-tight text-gray-900">{title}</h2>
      {meta && <div className="text-sm text-gray-500">{meta}</div>}
    </div>
  );
}
