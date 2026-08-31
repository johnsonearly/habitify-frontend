interface Props {
  memberName: string;
  onClick: () => void;
}

export default function NudgeButton({
  memberName,
  onClick,
}: Props) {
  return (
    <button
      onClick={onClick}
      className="
      px-5
      py-3
      rounded-xl
      border
      border-green-500
      hover:bg-green-500
      hover:text-white
      cursor:pointer
      transition
    "
    >
      Nudge {memberName}
    </button>
  );
}