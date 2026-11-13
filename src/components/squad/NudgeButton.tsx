import Button from "../dashboard/ui/Button";

interface Props {
  memberName: string;
  onClick: () => void;
}

export default function NudgeButton({ memberName, onClick }: Props) {
  return (
    <Button onClick={onClick} className="w-full sm:w-auto">
      Nudge {memberName}
    </Button>
  );
}
