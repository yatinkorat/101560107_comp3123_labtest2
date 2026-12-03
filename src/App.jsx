import { useEffect, useState } from 'react';
import useWeather from './hooks/useWeather';
import { hasApiKey } from './services/weatherService';
import { dailyForecast, themeFor } from './utils/format';
import SearchBar from './components/SearchBar';
import UnitToggle from './components/UnitToggle';
import CurrentWeatherCard from './components/CurrentWeatherCard';
import ForecastStrip from './components/ForecastStrip';
import WeatherDetails from './components/WeatherDetails';
import RawResponse from './components/RawResponse';
import './App.css';

const DEFAULT_CITY = 'Toronto';
const MAX_RECENT = 5;

/** useState that is also saved to localStorage, so preferences survive a reload. */
function useStoredState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

export default function App() {
  const { weather, forecast, loading, error, lastUpdated, search, searchByCoords, refresh, setError } =
    useWeather(DEFAULT_CITY);
  const [unit, setUnit] = useStoredState('skycast-unit', 'C');
  const [recent, setRecent] = useStoredState('skycast-recent', []);

  // Remember each city that loaded successfully.
  useEffect(() => {
    if (!weather) return;
    setRecent((prev) => [weather.name, ...prev.filter((c) => c !== weather.name)].slice(0, MAX_RECENT));
  }, [weather, setRecent]);

  // Show the city in the browser tab.
  useEffect(() => {
    if (weather) document.title = `${weather.name} · ${Math.round(weather.main.temp - 273.15)}°C | SkyCast`;
  }, [weather]);

  const handleLocate = () => {
    if (!navigator.geolocation) {
      setError('Your browser does not support location access.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => searchByCoords(pos.coords.latitude, pos.coords.longitude),
      () => setError('Location permission was denied. Search for a city instead.'),
      { timeout: 10000 },
    );
  };

  const days = dailyForecast(forecast);

  return (
    <div className={`app ${themeFor(weather)}`}>
      <div className="app__bg" aria-hidden="true" />

      <header className="topbar">
        <h1 className="brand">
          <img src="https://openweathermap.org/img/wn/02d@2x.png" alt="" width="44" height="44" />
          Weather <strong>Forecast</strong>
        </h1>
        <UnitToggle unit={unit} onChange={setUnit} />
      </header>

      {!hasApiKey && (
        <p className="banner">
          Demo mode: showing the sample Toronto response. Add <code>VITE_OPENWEATHER_API_KEY</code> to a{' '}
          <code>.env</code> file for live data.
        </p>
      )}

      <main className="layout">
        <div className="layout__side">
          {weather ? (
            <CurrentWeatherCard weather={weather} unit={unit} />
          ) : loading ? (
            <div className="hero card skeleton" />
          ) : (
            <div className="hero card empty">
              <img src="https://openweathermap.org/img/wn/50d@4x.png" alt="" width="150" height="150" />
              <p>No weather to show yet.</p>
              <p className="empty__hint">Search for a city to get started.</p>
            </div>
          )}
        </div>

        <div className="layout__main panel">
          <SearchBar
            onSearch={search}
            onLocate={handleLocate}
            recent={recent.filter((c) => c !== weather?.name)}
            loading={loading}
          />

          {error && (
            <div className="alert" role="alert">
              <span>⚠️ {error}</span>
              <button type="button" onClick={() => setError(null)} aria-label="Dismiss">
                ×
              </button>
            </div>
          )}

          {weather ? (
            <>
              <ForecastStrip days={days} timezone={weather.timezone} unit={unit} />
              <WeatherDetails weather={weather} unit={unit} />
            </>
          ) : (
            loading && <div className="details card card--glass skeleton skeleton--tall" />
          )}

          <div className="statusline">
            <span>
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" /> Loading weather…
                </>
              ) : (
                lastUpdated && `Updated ${lastUpdated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
              )}
            </span>
            {weather && (
              <button type="button" className="link-btn" onClick={refresh} disabled={loading}>
                ↻ Refresh
              </button>
            )}
          </div>
        </div>
      </main>

      {weather && (
        <div className="layout layout--single">
          <RawResponse data={weather} />
        </div>
      )}

      <footer className="footer">
        Data &amp; icons from{' '}
        <a href="https://openweathermap.org/" target="_blank" rel="noreferrer">
          OpenWeatherMap
        </a>{' '}
        · COMP3123 Lab Test 2 · 101560107
      </footer>
    </div>
  );
}
