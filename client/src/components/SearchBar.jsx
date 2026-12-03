import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch, delay = 300 }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const timeoutId = window.setTimeout(() => onSearch(value.trim()), delay);
    return () => window.clearTimeout(timeoutId);
  }, [delay, onSearch, value]);

  return (
    <label className="search-control">
      <span className="search-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.5 4.5" />
        </svg>
      </span>
      <span className="sr-only">Search by title or author</span>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search title or author..."
        aria-label="Search by title or author"
      />
    </label>
  );
}
