import type { ReactNode } from "react";

// The rows and switches every part of the settings is made of.

export function Row({ title, description, control, children }: { title: string; description: string; control: ReactNode; children?: ReactNode }) {
  return (
    <div className="px-4 py-4 sm:px-6">
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="font-semibold text-gray-900">{title}</p>
          <p className="mt-0.5 text-sm text-gray-600">{description}</p>
        </div>
        {control}
      </div>
      {children}
    </div>
  );
}

export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative mt-0.5 h-6 w-11 shrink-0 before:absolute before:-inset-2.5 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 ${
        checked ? "bg-green-600" : "bg-gray-300"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${checked ? "translate-x-5" : ""}`}
      />
    </button>
  );
}

export function TimeInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <input
      type="time"
      aria-label={label}
      value={value}
      onChange={(e) => e.target.value && onChange(e.target.value)}
      className="h-9 rounded-full border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none focus:border-green-600"
    />
  );
}
