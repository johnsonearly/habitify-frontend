import type { Sharing } from "../../types";

interface Props {
  sharing: Sharing;
  onChange: (sharing: Sharing) => void;
  disabled?: boolean;
}

const OPTIONS: { key: keyof Sharing; label: string }[] = [
  { key: "shareTitle", label: "What this habit is called" },
  { key: "shareProgress", label: "When I complete a session, and my last 7 days" },
  { key: "shareMilestones", label: "When I reach 10, 25, 50... sessions" },
];

/** Every box starts empty: a squad sees nothing but a name until the user decides otherwise. */
export default function SharingOptions({ sharing, onChange, disabled }: Props) {
  return (
    <fieldset disabled={disabled}>
      <legend className="text-sm font-semibold text-gray-900">What can the squad see?</legend>
      <div className="mt-2 space-y-2">
        {OPTIONS.map(({ key, label }) => (
          <label key={key} className="flex cursor-pointer items-start gap-2.5 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={sharing[key]}
              onChange={(e) => onChange({ ...sharing, [key]: e.target.checked })}
              className="mt-0.5 h-4 w-4 shrink-0 accent-green-600"
            />
            {label}
          </label>
        ))}
      </div>
      <p className="mt-2 text-sm text-gray-500">Missed days, reasons, small versions and your other habits always stay private.</p>
    </fieldset>
  );
}
