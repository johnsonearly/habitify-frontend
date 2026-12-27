import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface Props {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  /** "field": bordered pill (filters). "heading": bold borderless title (switchers). */
  variant?: "field" | "heading";
  /** Which edge the menu lines up with, so it never runs off-screen. */
  align?: "start" | "end";
  disabled?: boolean;
  /** Lets a field grow to fit longer options. */
  wide?: boolean;
}

const triggerStyles = {
  field:
    "h-9 max-w-44 gap-2 rounded-full border border-zinc-200 bg-white px-3.5 text-sm text-zinc-700 hover:border-zinc-300 focus-visible:border-green-600",
  heading:
    "-ml-1 gap-1.5 rounded-xl px-1 py-0.5 text-lg font-bold tracking-tight text-gray-900 hover:bg-zinc-100",
};

/**
 * Custom dropdown that follows the date-of-birth picker's popover conventions
 * (white surface, zinc border, rounded corners, soft shadow, zinc hover), with the
 * brand green marking the selected option. Replaces the native <select>.
 */
export default function Select({
  options,
  value,
  onChange,
  ariaLabel,
  variant = "field",
  align = "start",
  disabled = false,
  wide = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = options[selectedIndex];

  const openMenu = () => {
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const choose = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    close();
  };

  // Close when clicking or tapping outside.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  // Move focus into the list when it opens so the keyboard works immediately.
  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  const move = (direction: 1 | -1) => {
    let next = active;
    for (let i = 0; i < options.length; i++) {
      next = (next + direction + options.length) % options.length;
      if (!options[next].disabled) break;
    }
    setActive(next);
    listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        move(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        move(-1);
        break;
      case "Home":
        event.preventDefault();
        setActive(options.findIndex((o) => !o.disabled));
        break;
      case "End":
        event.preventDefault();
        setActive(options.length - 1 - [...options].reverse().findIndex((o) => !o.disabled));
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(active);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? close(false) : openMenu())}
        className={`inline-flex cursor-pointer items-center outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:cursor-not-allowed disabled:opacity-50 ${triggerStyles[variant]} ${wide ? "max-w-full!" : ""}`}
      >
        <span className="truncate">{selected?.label ?? "Select"}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={ariaLabel}
          aria-activedescendant={`${listId}-${active}`}
          onKeyDown={handleListKeyDown}
          className={`absolute top-full z-50 mt-2 max-h-64 min-w-48 max-w-[calc(100vw-2.5rem)] overflow-y-auto rounded-xl border border-zinc-200 bg-white p-1 shadow-xl outline-none ${
            align === "end" ? "right-0" : "left-0"
          }`}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled}
                onClick={() => choose(index)}
                onMouseEnter={() => !option.disabled && setActive(index)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                  option.disabled
                    ? "cursor-not-allowed text-zinc-300"
                    : isSelected
                      ? "bg-green-50 font-semibold text-green-700"
                      : "text-zinc-700"
                } ${!option.disabled && index === active && !isSelected ? "bg-zinc-100 text-zinc-900" : ""} ${
                  !option.disabled && index === active && isSelected ? "bg-green-100" : ""
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
