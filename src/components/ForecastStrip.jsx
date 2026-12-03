import { iconUrl } from '../services/weatherService';
import { convertTemp, formatShortDay } from '../utils/format';

/**
 * Next days at a glance (from the free 5 day / 3 hour forecast endpoint).
 * Props: days (from dailyForecast()), timezone, unit
 */
export default function ForecastStrip({ days, timezone, unit }) {
  if (!days.length) return null;

  return (
    <section className="forecast card card--glass" aria-label="5 day forecast">
      {days.map((day, i) => (
        <div key={day.key} className={`forecast__day${i === 0 ? ' forecast__day--active' : ''}`}>
          <span className="forecast__name">{i === 0 ? 'Today' : formatShortDay(day.dt, timezone)}</span>
          <img src={iconUrl(day.icon)} alt={day.description} title={day.description} width="56" height="56" />
          <span className="forecast__temps">
            <strong>{convertTemp(day.max, unit)}°</strong>
            <span>{convertTemp(day.min, unit)}°</span>
          </span>
          {day.pop >= 0.2 && <span className="forecast__pop" title="Chance of precipitation">💧 {Math.round(day.pop * 100)}%</span>}
        </div>
      ))}
    </section>
  );
}
