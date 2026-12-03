// Helpers that turn raw API values into readable text.

/** Kelvin → °C or °F (rounded). */
export const convertTemp = (kelvin, unit) => {
  const c = kelvin - 273.15;
  return Math.round(unit === 'F' ? (c * 9) / 5 + 32 : c);
};

export const formatTemp = (kelvin, unit) => `${convertTemp(kelvin, unit)}°${unit}`;

/** Wind m/s → km/h (metric) or mph (imperial). */
export const formatWind = (ms, unit) =>
  unit === 'F' ? `${(ms * 2.23694).toFixed(1)} mph` : `${(ms * 3.6).toFixed(1)} km/h`;

/** Metres → km or miles. */
export const formatVisibility = (m, unit) => {
  if (m == null) return '—';
  return unit === 'F' ? `${(m / 1609.34).toFixed(1)} mi` : `${(m / 1000).toFixed(1)} km`;
};

const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
export const degToCompass = (deg) => COMPASS[Math.round(deg / 22.5) % 16];

/**
 * A unix time shown in the city's own local time.
 * The API gives `timezone` as a shift in seconds from UTC, so we add it
 * and then format the result as if it were UTC.
 */
export const cityDate = (unix, tzOffset) => new Date((unix + tzOffset) * 1000);

const fmt = (opts) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...opts });

export const formatTime = (unix, tz) => fmt({ hour: 'numeric', minute: '2-digit' }).format(cityDate(unix, tz));
export const formatWeekday = (unix, tz) => fmt({ weekday: 'long' }).format(cityDate(unix, tz));
export const formatShortDay = (unix, tz) => fmt({ weekday: 'short' }).format(cityDate(unix, tz));
export const formatDate = (unix, tz) =>
  fmt({ day: 'numeric', month: 'short', year: 'numeric' }).format(cityDate(unix, tz));
export const formatDateKey = (unix, tz) => cityDate(unix, tz).toISOString().slice(0, 10);

/** -18000 → "UTC−05:00" */
export const formatUtcOffset = (seconds) => {
  const sign = seconds >= 0 ? '+' : '−';
  const abs = Math.abs(seconds);
  const h = String(Math.floor(abs / 3600)).padStart(2, '0');
  const m = String(Math.floor((abs % 3600) / 60)).padStart(2, '0');
  return `UTC${sign}${h}:${m}`;
};

/** Daylight length between sunrise and sunset, e.g. "9h 46m". */
export const formatDuration = (seconds) => `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;

export const formatCoord = (value, pos, neg) => `${Math.abs(value).toFixed(2)}° ${value >= 0 ? pos : neg}`;

const capitalize = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());
export const titleCase = (s = '') => capitalize(s);

/** Country code → full name, e.g. "CA" → "Canada". */
export const countryName = (code) => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || code;
  } catch {
    return code;
  }
};

/**
 * Picks a colour theme from the weather condition group and day/night
 * (icon codes end in "d" for day and "n" for night).
 */
export const themeFor = (weather) => {
  if (!weather) return 'theme-default';
  const { main, icon } = weather.weather[0];
  const night = icon.endsWith('n');
  const group = {
    Clear: 'clear',
    Clouds: 'clouds',
    Rain: 'rain',
    Drizzle: 'rain',
    Thunderstorm: 'storm',
    Snow: 'snow',
  }[main] || 'mist';
  return `theme-${group}${night ? '-night' : ''}`;
};

/**
 * Collapses the 3-hourly forecast list into one entry per day:
 * lowest min, highest max, and the icon nearest to midday.
 */
export const dailyForecast = (forecast, days = 5) => {
  if (!forecast?.list) return [];
  const tz = forecast.city.timezone;
  const byDay = new Map();
  forecast.list.forEach((item) => {
    const key = formatDateKey(item.dt, tz);
    const hour = cityDate(item.dt, tz).getUTCHours();
    const day = byDay.get(key);
    if (!day) {
      byDay.set(key, { key, dt: item.dt, min: item.main.temp_min, max: item.main.temp_max, item, hourGap: Math.abs(hour - 12), pop: item.pop ?? 0 });
    } else {
      day.min = Math.min(day.min, item.main.temp_min);
      day.max = Math.max(day.max, item.main.temp_max);
      day.pop = Math.max(day.pop, item.pop ?? 0);
      if (Math.abs(hour - 12) < day.hourGap) {
        day.item = item;
        day.hourGap = Math.abs(hour - 12);
      }
    }
  });
  return [...byDay.values()].slice(0, days).map((d) => ({
    key: d.key,
    dt: d.dt,
    min: d.min,
    max: d.max,
    pop: d.pop,
    icon: d.item.weather[0].icon,
    description: d.item.weather[0].description,
  }));
};
