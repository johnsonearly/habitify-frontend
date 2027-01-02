import type { ReactNode } from "react";

interface Props {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  label?: string;
  className?: string;
}

/** A choice in the scenes. Pressed in once it's theirs. */
export default function Pick({ on, onClick, children, label, className = "px-4 py-2.5" }: Props) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onClick}
      className={`min-h-12 cursor-pointer rounded-lg font-bold transition active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${
        on ? "bg-sun text-night" : "bg-dusk text-white hover:brightness-125"
      } ${className}`}
    >
      {children}
    </button>
  );
}
