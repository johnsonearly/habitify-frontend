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
        className="cursor-pointer rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-700 transition hover:bg-green-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
      >
        {suggestion}
      </button>
    ))}
  </div>
);

export default SuggestionTags;
