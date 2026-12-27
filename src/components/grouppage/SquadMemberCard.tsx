interface Props {
  initials: string;
  name: string;
  /** Null when the member keeps the habit private. */
  description: string | null;
  
}

const SquadMemberCard = ({
  initials,
  name,
  description,
 
}: Props) => {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">

      <div className="flex items-start gap-4">

        {/* Avatar */}
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 font-semibold text-green-700">
          {initials}
        </div>

        {/* Content */}
        <div className="flex-1">

          <div className="flex items-center justify-between">

            <h3 className="font-semibold text-gray-900">
              {name}
            </h3>

            
          </div>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            {description ?? "Keeping their habit private"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SquadMemberCard;