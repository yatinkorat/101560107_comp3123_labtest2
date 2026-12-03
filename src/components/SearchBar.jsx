import { useState } from 'react';

/**
 * City search box + "use my location" button + recent-search chips.
 * Props:
 *  - onSearch(city)        called with the text the user submitted
 *  - onLocate()            called when the location button is pressed
 *  - recent: string[]      recently searched cities
 *  - loading: boolean      disables the form while a request is in flight
 */
export default function SearchBar({ onSearch, onLocate, recent, loading }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSearch(text.trim());
    setText('');
  };

  return (
    <div className="search">
      <form className="search__form" onSubmit={handleSubmit} role="search">
        <span className="search__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </span>
        <input
          className="search__input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search a city… e.g. Mumbai, Paris, Tokyo"
          aria-label="City name"
          autoComplete="off"
        />
        <button className="search__btn" type="submit" disabled={loading || !text.trim()}>
          Search
        </button>
        <button
          className="search__locate"
          type="button"
          onClick={onLocate}
          disabled={loading}
          title="Use my current location"
          aria-label="Use my current location"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="3.5" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            <circle cx="12" cy="12" r="7.5" />
          </svg>
        </button>
      </form>

      {recent.length > 0 && (
        <div className="search__recent" aria-label="Recent searches">
          {recent.map((city) => (
            <button key={city} type="button" className="chip" onClick={() => onSearch(city)} disabled={loading}>
              {city}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
