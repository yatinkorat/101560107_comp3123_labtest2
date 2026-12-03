import DetailItem from './DetailItem';
import {
  degToCompass,
  formatCoord,
  formatTemp,
  formatVisibility,
  formatWind,
  formatTime,
  formatDate,
  formatUtcOffset,
  countryName,
  formatDuration,
} from '../utils/format';

/**
 * Every value from the current-weather response, grouped so it is easy to scan.
 * Props: weather (API response), unit ('C' | 'F')
 */
export default function WeatherDetails({ weather, unit }) {
  const { main, wind, clouds, visibility, coord, sys, timezone, dt, id, name, base, rain, snow } = weather;
  const condition = weather.weather[0];

  return (
    <section className="details card card--glass" aria-label="Weather details">
      <h3 className="section-title">Today's highlights</h3>

      <div className="details__grid">
        <DetailItem icon="🌡️" label="Temperature" value={formatTemp(main.temp, unit)} hint={`Feels like ${formatTemp(main.feels_like, unit)}`} />
        <DetailItem icon="↕️" label="Min / Max" value={`${formatTemp(main.temp_min, unit)} / ${formatTemp(main.temp_max, unit)}`} />
        <DetailItem icon="💧" label="Humidity" value={`${main.humidity}%`} hint={<Meter value={main.humidity} />} />
        <DetailItem icon="☁️" label="Cloudiness" value={`${clouds.all}%`} hint={<Meter value={clouds.all} />} />
        <DetailItem
          icon={<span className="wind-arrow" style={{ transform: `rotate(${wind.deg + 180}deg)` }}>➤</span>}
          label="Wind"
          value={formatWind(wind.speed, unit)}
          hint={`${degToCompass(wind.deg)} (${wind.deg}°)${wind.gust ? ` · gusts ${formatWind(wind.gust, unit)}` : ''}`}
        />
        <DetailItem icon="👁️" label="Visibility" value={formatVisibility(visibility, unit)} hint={visibility >= 10000 ? 'Clear view' : 'Reduced'} />
        <DetailItem icon="🧭" label="Pressure" value={`${main.pressure} hPa`} hint={main.pressure > 1013 ? 'High pressure' : 'Low pressure'} />
        <DetailItem icon="🌊" label="Sea level" value={`${main.sea_level ?? main.pressure} hPa`} />
        <DetailItem icon="⛰️" label="Ground level" value={main.grnd_level ? `${main.grnd_level} hPa` : '—'} />
        {rain?.['1h'] != null && <DetailItem icon="🌧️" label="Rain (1h)" value={`${rain['1h']} mm`} />}
        {snow?.['1h'] != null && <DetailItem icon="❄️" label="Snow (1h)" value={`${snow['1h']} mm`} />}
      </div>

      <SunCycle sunrise={sys.sunrise} sunset={sys.sunset} dt={dt} timezone={timezone} />

      <dl className="meta">
        <div><dt>Location</dt><dd>{name}, {countryName(sys.country)} ({sys.country})</dd></div>
        <div><dt>Coordinates</dt><dd>{formatCoord(coord.lat, 'N', 'S')}, {formatCoord(coord.lon, 'E', 'W')}</dd></div>
        <div><dt>Timezone</dt><dd>{formatUtcOffset(timezone)}</dd></div>
        <div><dt>Observed</dt><dd>{formatDate(dt, timezone)}, {formatTime(dt, timezone)}</dd></div>
        <div><dt>Condition</dt><dd>{condition.main} – {condition.description} (#{condition.id}, icon {condition.icon})</dd></div>
        <div><dt>City ID · Source</dt><dd>{id} · {base}</dd></div>
      </dl>
    </section>
  );
}

/** Thin bar used under percentage values. */
function Meter({ value }) {
  return (
    <span className="meter" role="img" aria-label={`${value}%`}>
      <span className="meter__fill" style={{ width: `${Math.min(value, 100)}%` }} />
    </span>
  );
}

/** Sunrise → sunset arc with the sun placed at the observation time. */
function SunCycle({ sunrise, sunset, dt, timezone }) {
  const progress = Math.min(Math.max((dt - sunrise) / (sunset - sunrise), 0), 1);
  const isDay = dt >= sunrise && dt <= sunset;
  const daylight = sunset - sunrise;
  // Point on a half-ellipse from (10,60) to (190,60).
  const angle = Math.PI * (1 - progress);
  const x = 100 + 90 * Math.cos(angle);
  const y = 60 - 50 * Math.sin(angle);

  return (
    <div className="sun">
      <div className="sun__label">
        <span>🌅 Sunrise</span>
        <strong>{formatTime(sunrise, timezone)}</strong>
      </div>
      <svg className="sun__arc" viewBox="0 0 200 70" aria-hidden="true">
        <path d="M10 60 A90 50 0 0 1 190 60" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 4" />
        <line x1="0" y1="60" x2="200" y2="60" stroke="currentColor" strokeOpacity="0.25" />
        <circle cx={x} cy={y} r="7" className={isDay ? 'sun__dot' : 'sun__dot sun__dot--night'} />
      </svg>
      <div className="sun__label sun__label--right">
        <span>🌇 Sunset</span>
        <strong>{formatTime(sunset, timezone)}</strong>
      </div>
      <p className="sun__caption">
        {formatDuration(daylight)} of daylight · {isDay ? 'Daytime' : 'Night-time'} at observation
      </p>
    </div>
  );
}
