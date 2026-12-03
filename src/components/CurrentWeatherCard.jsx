import { iconUrl } from '../services/weatherService';
import useCityClock from '../hooks/useCityClock';
import { countryName, formatDate, formatTemp, formatTime, formatWeekday, titleCase } from '../utils/format';

/**
 * The large "hero" card: day, date, live local time, location, icon,
 * temperature and condition.
 * Props: weather (API response), unit ('C' | 'F')
 */
export default function CurrentWeatherCard({ weather, unit }) {
  const { name, sys, timezone, main } = weather;
  const condition = weather.weather[0];
  const now = useCityClock(timezone);

  return (
    <section className="hero card" aria-label={`Current weather in ${name}`}>
      <div className="hero__top">
        <h2 className="hero__day">{formatWeekday(now, timezone)}</h2>
        <p className="hero__date">
          {formatDate(now, timezone)} · <span className="hero__clock">{formatTime(now, timezone)}</span>
        </p>
        <p className="hero__location">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
            <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
          </svg>
          {name}, {countryName(sys.country)}
        </p>
      </div>

      <img
        className="hero__icon"
        src={iconUrl(condition.icon, '4x')}
        alt={condition.description}
        width="150"
        height="150"
      />

      <div className="hero__bottom">
        <p className="hero__temp">{formatTemp(main.temp, unit)}</p>
        <p className="hero__condition">{condition.main}</p>
        <p className="hero__desc">
          {titleCase(condition.description)} · Feels like {formatTemp(main.feels_like, unit)}
        </p>
        <p className="hero__range">
          <span title="Maximum temperature">↑ {formatTemp(main.temp_max, unit)}</span>
          <span title="Minimum temperature">↓ {formatTemp(main.temp_min, unit)}</span>
        </p>
      </div>
    </section>
  );
}
