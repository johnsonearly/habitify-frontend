import { useId } from "react";

import DatePicker from "../DatePicker";
import { MINIMUM_AGE, latestBirthDate } from "../../utils/age";

interface Props {
  value: string;
  onChange: (dateOfBirth: string) => void;
  /** Shown once someone tries to continue with it. */
  problem: string | null;
}

/** Dates that are too recent can't be picked. They are never changed for the person. */
export default function BirthDateField({ value, onChange, problem }: Props) {
  const id = useId();
  return (
    <div>
      <p id={`${id}-label`} className="mb-1.5 block text-xs font-medium text-zinc-500">
        Date of Birth
      </p>
      <DatePicker
        value={value}
        onChange={onChange}
        max={latestBirthDate()}
        labelledBy={`${id}-label`}
        describedBy={`${id}-hint`}
        invalid={problem !== null}
      />
      <p
        id={`${id}-hint`}
        role={problem ? "alert" : undefined}
        className={`mt-1.5 text-xs ${problem ? "text-red-600" : "text-zinc-500"}`}
      >
        {problem ?? `You need to be ${MINIMUM_AGE} or older to join.`}
      </p>
    </div>
  );
}
