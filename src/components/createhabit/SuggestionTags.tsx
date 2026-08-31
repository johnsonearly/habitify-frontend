interface Props {
  suggestions: string[];
  onSelect: (value: string) => void;
}

const SuggestionTags = ({
  suggestions,
  onSelect,
}: Props) => {
  return (
    <div className="mt-5 flex flex-wrap gap-3">

      {suggestions.map((suggestion) => (
        <button
          key={suggestion}
          onClick={() => onSelect(suggestion)}
          className="rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-700 transition hover:bg-green-100"
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
};

export default SuggestionTags;