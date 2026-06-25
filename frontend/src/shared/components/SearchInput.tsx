type SearchInputProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
};

/**
 * Renders a reusable accessible search input for overview and list pages.
 */
export function SearchInput({
  label,
  placeholder = "Search...",
  value,
  onChange,
}: SearchInputProps) {
  return (
    <label className="search-input">
      <span className="search-input__label">{label}</span>

      <input
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}