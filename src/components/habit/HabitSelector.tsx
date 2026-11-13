import Select from "../dashboard/ui/Select";

interface Props {
  habits: string[];
  selected: string;
  onChange: (habit: string) => void;
}

export default function HabitSelector({ habits, selected, onChange }: Props) {
  return (
    <Select
      variant="heading"
      ariaLabel="Choose squad"
      value={selected}
      onChange={onChange}
      options={habits.map((habit) => ({ value: habit, label: habit }))}
    />
  );
}
