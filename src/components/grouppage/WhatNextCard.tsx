interface Props {
  title: string;
  description: string;
}

const WhatNextCard = ({
  title,
  description,
}: Props) => {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">

      <h3 className="text-lg font-semibold text-gray-900">
        {title}
      </h3>

      <p className="mt-3 leading-7 text-gray-600">
        {description}
      </p>
    </div>
  );
};

export default WhatNextCard;