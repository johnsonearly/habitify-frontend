interface Props {
  suggestions: string[];
  onSelect: (value: string) => void;
}

const SuggestionTags = ({ suggestions, onSelect }: Props) => (
  <div className="mt-3 flex flex-wrap gap-2">
    {suggestions.map((suggestion) => (
      <button
        key={suggestion}
        type="button"
        onClick={() => onSelect(suggestion)}
        className="cursor-pointer rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-gray-300 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
      >
        {suggestion}
      </button>
    ))}
  </div>
);

export default SuggestionTags;
