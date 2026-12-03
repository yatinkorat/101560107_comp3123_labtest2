import { useEffect, useState } from 'react';
import { interval } from 'rxjs';
import { map, startWith } from 'rxjs/operators';

/**
 * Live local time of the searched city, ticking every second.
 * Uses an RxJS interval Observable; the subscription is cleaned up when the
 * timezone changes or the component unmounts.
 * Returns the current unix time (seconds) — format it with the city's offset.
 */
export default function useCityClock(timezone) {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    if (timezone === undefined) return undefined;
    const sub = interval(1000)
      .pipe(
        startWith(0),
        map(() => Math.floor(Date.now() / 1000)),
      )
      .subscribe(setNow);
    return () => sub.unsubscribe();
  }, [timezone]);

  return now;
}
