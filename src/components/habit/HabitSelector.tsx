interface Props {
  habits: string[];
  selected: string;
  onChange: (habit: string) =>void;
}

export default function HabitSelector({
  habits,
  selected,
  onChange,
}: Props) {
  return (
    <select
      value={selected}
      onChange={(e) => onChange(e.target.value)}
      className="
        bg-transparent
        text-xl
        font-bold
        outline-none
        cursor-pointer
      "
    >
      {habits.map((habit) => (
        <option
          key={habit}
          value={habit}
          className="text-black"
        >
          {habit}
        </option>
      ))}
    </select>
  );
}