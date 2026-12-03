import { useEffect, useMemo, useState } from 'react';
import { Subject, forkJoin, of } from 'rxjs';
import { catchError, filter, map, switchMap, tap } from 'rxjs/operators';
import { getCurrentWeather$, getForecast$, toFriendlyError } from '../services/weatherService';

/**
 * Weather data driven by an RxJS stream of search queries.
 *
 *  search$ ──map──filter──tap(loading)──switchMap(forkJoin(current, forecast))──▶ React state
 *
 * switchMap cancels the previous request when a new search arrives, so a slow
 * response for an old city can never overwrite the city the user asked for last.
 */
export default function useWeather(initialCity) {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // One Subject for the life of the component: every search is pushed into it.
  const search$ = useMemo(() => new Subject(), []);

  // Subscribe once on mount, unsubscribe on unmount (cleans up in-flight requests).
  useEffect(() => {
    const subscription = search$
      .pipe(
        map((query) => (typeof query === 'string' ? { q: query.trim() } : query)),
        filter((query) => (query.q !== undefined ? query.q.length > 0 : true)),
        tap(() => {
          setLoading(true);
          setError(null);
        }),
        switchMap((query) =>
          forkJoin({
            current: getCurrentWeather$(query),
            // The forecast is a bonus: if it fails, still show current weather.
            forecast: getForecast$(query).pipe(catchError(() => of(null))),
          }).pipe(
            map((result) => ({ ok: true, ...result })),
            catchError((err) =>
              of({
                ok: false,
                message: err?.demo
                  ? 'Demo mode: add your OpenWeatherMap API key to search other cities.'
                  : toFriendlyError(err),
              }),
            ),
          ),
        ),
      )
      .subscribe((result) => {
        setLoading(false);
        if (result.ok) {
          setWeather(result.current);
          setForecast(result.forecast);
          setLastUpdated(new Date());
        } else {
          setError(result.message);
        }
      });

    return () => subscription.unsubscribe();
  }, [search$]);

  // Fetch the default city when the page first loads.
  useEffect(() => {
    search$.next(initialCity);
  }, [search$, initialCity]);

  const search = (city) => search$.next(city);
  const searchByCoords = (lat, lon) => search$.next({ lat, lon });
  const refresh = () =>
    weather && search$.next(`${weather.name},${weather.sys.country}`);

  return { weather, forecast, loading, error, lastUpdated, search, searchByCoords, refresh, setError };
}
