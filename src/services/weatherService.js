import axios from 'axios';
import { from, of, throwError } from 'rxjs';
import { map, delay } from 'rxjs/operators';
import sampleWeather from '../data/sampleWeather.json';

// OpenWeatherMap API key comes from an environment variable so it is never committed.
// Locally: put it in a .env file. On Vercel: add it under Project Settings → Environment Variables.
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const hasApiKey = Boolean(API_KEY);

/** Weather condition icon URL (https://openweathermap.org/weather-conditions). */
export const iconUrl = (icon, size = '2x') =>
  `https://openweathermap.org/img/wn/${icon}@${size}.png`;

const api = axios.create({ baseURL: BASE_URL, timeout: 10000 });

/**
 * A query is either { q: 'Toronto' } (search by city name)
 * or { lat, lon } (search by the browser's location).
 */
const toParams = (query) =>
  query.q ? { q: query.q, appid: API_KEY } : { lat: query.lat, lon: query.lon, appid: API_KEY };

/** Turns an axios error into a message a user can act on. */
export const toFriendlyError = (err) => {
  const status = err?.response?.status;
  if (status === 404) return 'City not found. Check the spelling and try again (e.g. "London, GB").';
  if (status === 401) return 'Invalid API key. Check VITE_OPENWEATHER_API_KEY (new keys can take up to 2 hours to activate).';
  if (status === 429) return 'Too many requests. Please wait a minute and try again.';
  if (err?.code === 'ECONNABORTED') return 'The weather service took too long to respond.';
  if (!err?.response) return 'Network error. Check your internet connection.';
  return err?.response?.data?.message || 'Something went wrong while loading the weather.';
};

/**
 * Current weather: GET /data/2.5/weather?q={city}&appid={APIkey}
 * Returned as an RxJS Observable so it can be composed with switchMap / forkJoin.
 * Values are in Kelvin (the API default); the UI converts to °C or °F.
 */
export const getCurrentWeather$ = (query) => {
  if (!hasApiKey) {
    // Demo mode: no key configured, show the sample Postman response.
    return query.q && query.q.split(',')[0].trim().toLowerCase() !== 'toronto'
      ? throwError(() => ({ demo: true }))
      : of(sampleWeather).pipe(delay(300));
  }
  return from(api.get('/weather', { params: toParams(query) })).pipe(map((res) => res.data));
};

/** 5 day / 3 hour forecast: GET /data/2.5/forecast (also free with the same key). */
export const getForecast$ = (query) => {
  if (!hasApiKey) return of(null);
  return from(api.get('/forecast', { params: toParams(query) })).pipe(map((res) => res.data));
};
