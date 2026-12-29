import { useId, useState } from "react";

type DatePickerProps = {
  value: string;
  onChange: (date: string) => void;
  /** The latest day that can be picked, as "YYYY-MM-DD". */
  max: string;
  labelledBy: string;
  describedBy: string;
  invalid: boolean;
};

export default function DatePicker({
  value,
  onChange,
  max,
  labelledBy,
  describedBy,
  invalid,
}: DatePickerProps) {
  const valueId = useId();
  const [maxYear, maxMonth] = max.split("-").map(Number);
  const latestMonth = new Date(maxYear, maxMonth - 1, 1);

  const [isOpen, setIsOpen] = useState(false);

  const [calendarView, setCalendarView] = useState<
    "days" | "months" | "years"
  >("days");

  const [currentMonth, setCurrentMonth] = useState(
    value ? new Date(`${value}T00:00:00`) : latestMonth
  );

  const [yearStart, setYearStart] = useState(
    Math.floor(maxYear / 10) * 10
  );

  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1
  ).getDay();

  const currentYear = currentMonth.getFullYear();
  const currentMonthIndex = currentMonth.getMonth();

  const monthName = currentMonth.toLocaleString("default", {
    month: "long",
  });

  const formatDate = (date: Date) => {
    return `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(
      2,
      "0"
    )}`;
  };

  const previousMonth = () => {
    setCurrentMonth(
      new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() - 1,
        1
      )
    );
  };

  const nextMonth = () => {
    const next = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      1
    );

    if (next <= latestMonth) {
      setCurrentMonth(next);
    }
  };

  const selectYear = (year: number) => {
    const month = new Date(year, currentMonth.getMonth(), 1);
    setCurrentMonth(month > latestMonth ? latestMonth : month);

    setCalendarView("months");
  };

  const selectMonth = (month: number) => {
    const selectedMonth = new Date(
      currentMonth.getFullYear(),
      month,
      1
    );

    if (selectedMonth > latestMonth) return;

    setCurrentMonth(selectedMonth);
    setCalendarView("days");
  };

  const selectDate = (day: number) => {
    const selectedDate = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    );

    if (formatDate(selectedDate) > max) return;

    onChange(formatDate(selectedDate));

    setIsOpen(false);
    setCalendarView("days");
  };

  const displayDate = value
    ? new Date(`${value}T00:00:00`).toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
        }
      )
    : "";

  return (
    <div className="relative">
      {/* Input */}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-labelledby={`${labelledBy} ${valueId}`}
        aria-describedby={describedBy}
        onClick={() => {
          setIsOpen(!isOpen);
          setCalendarView("days");
        }}
        className={`flex h-11 w-full items-center justify-between rounded-lg border bg-zinc-50/50 px-3.5 text-left text-sm outline-none transition-all duration-200 focus:border-zinc-900 focus:bg-white ${
          invalid ? "border-red-400" : "border-zinc-200 hover:border-zinc-300"
        }`}
      >
        <span
          id={valueId}
          className={
            value ? "text-zinc-900" : "text-zinc-400"
          }
        >
          {displayDate || "Select your date of birth"}
        </span>

        <svg
          className={`h-4 w-4 text-zinc-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m6 9 6 6 6-6"
          />
        </svg>
      </button>

      {/* Calendar */}
      {isOpen && (
        <div className="absolute left-0 top-full z-50 mt-2 w-full min-w-[320px] rounded-xl border border-zinc-200 bg-white p-4 shadow-xl">
          {/* DAYS */}
          {calendarView === "days" && (
            <>
              <div className="mb-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={previousMonth}
                  aria-label="Previous month"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
                >
                  ←
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarView("months")
                    }
                    className="rounded-md px-2 py-1 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
                  >
                    {monthName}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setYearStart(
                        Math.floor(currentYear / 10) * 10
                      );

                      setCalendarView("years");
                    }}
                    className="rounded-md px-2 py-1 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
                  >
                    {currentYear}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={nextMonth}
                  aria-label="Next month"
                  disabled={
                    currentYear === maxYear &&
                    currentMonthIndex === maxMonth - 1
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"
                >
                  →
                </button>
              </div>

              <div className="mb-2 grid grid-cols-7">
                {[
                  "Su",
                  "Mo",
                  "Tu",
                  "We",
                  "Th",
                  "Fr",
                  "Sa",
                ].map((day) => (
                  <div
                    key={day}
                    className="py-1 text-center text-xs font-medium text-zinc-400"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({
                  length: firstDayOfMonth,
                }).map((_, index) => (
                  <div key={`empty-${index}`} />
                ))}

                {Array.from(
                  { length: daysInMonth },
                  (_, index) => {
                    const day = index + 1;

                    const date = new Date(
                      currentYear,
                      currentMonthIndex,
                      day
                    );

                    const dateValue = formatDate(date);

                    const isSelected =
                      value === dateValue;

                    const isTooLate = dateValue > max;

                    return (
                      <button
                        key={day}
                        type="button"
                        disabled={isTooLate}
                        onClick={() => selectDate(day)}
                        className={`flex h-9 w-full items-center justify-center rounded-md text-sm transition ${
                          isSelected
                            ? "bg-zinc-900 font-medium text-white"
                            : isTooLate
                            ? "cursor-not-allowed text-zinc-200"
                            : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  }
                )}
              </div>
            </>
          )}

          {/* MONTHS */}
          {calendarView === "months" && (
            <>
              <div className="mb-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCalendarView("years")}
                  className="rounded-md px-2 py-1 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
                >
                  {currentYear}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setCalendarView("days")
                  }
                  className="rounded-md px-2 py-1 text-xs text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                >
                  Back
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {Array.from(
                  { length: 12 },
                  (_, index) => {
                    const month = new Date(
                      currentYear,
                      index,
                      1
                    );

                    const name = month.toLocaleString(
                      "default",
                      { month: "short" }
                    );

                    const isTooLate = month > latestMonth;

                    return (
                      <button
                        key={index}
                        type="button"
                        disabled={isTooLate}
                        onClick={() =>
                          selectMonth(index)
                        }
                        className={`rounded-lg py-3 text-sm transition ${
                          index === currentMonthIndex
                            ? "bg-zinc-900 font-medium text-white"
                            : isTooLate
                            ? "cursor-not-allowed text-zinc-200"
                            : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"
                        }`}
                      >
                        {name}
                      </button>
                    );
                  }
                )}
              </div>
            </>
          )}

          {/* YEARS */}
          {calendarView === "years" && (
            <>
              <div className="mb-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setYearStart(yearStart - 10)
                  }
                  aria-label="Earlier years"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                >
                  ←
                </button>

                <p className="text-sm font-semibold text-zinc-900">
                  {yearStart} – {yearStart + 9}
                </p>

                <button
                  type="button"
                  disabled={
                    yearStart + 10 > maxYear
                  }
                  onClick={() =>
                    setYearStart(yearStart + 10)
                  }
                  aria-label="Later years"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"
                >
                  →
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {Array.from(
                  { length: 10 },
                  (_, index) => {
                    const year = yearStart + index;

                    const isTooLate = year > maxYear;

                    const isSelected =
                      year === currentYear;

                    return (
                      <button
                        key={year}
                        type="button"
                        disabled={isTooLate}
                        onClick={() =>
                          selectYear(year)
                        }
                        className={`rounded-lg py-3 text-sm transition ${
                          isSelected
                            ? "bg-zinc-900 font-medium text-white"
                            : isTooLate
                            ? "cursor-not-allowed text-zinc-200"
                            : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"
                        }`}
                      >
                        {year}
                      </button>
                    );
                  }
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
