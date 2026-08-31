  interface Props {
  userName: string;
}

export default function Navbar({ userName }: Props) {
  const today = new Date().toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    }
  );

  return (
    <div className="flex justify-between items-center">
      <h1 className="text-2xl font-bold">
        Good Day, {userName}
      </h1>

      <span className="text-gray-500">
        {today}
      </span>
    </div>
  );
}