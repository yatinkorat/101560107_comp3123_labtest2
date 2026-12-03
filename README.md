# 101560107_comp3123_labtest2 – Weather Forecast App

A React weather app that shows the **current weather** and a **5-day forecast** for any city, using the
[OpenWeatherMap API](https://openweathermap.org/api). Search by city name or use your current location,
switch between °C and °F, and the whole page re-themes itself based on the weather condition and day/night.

- **Student ID:** 101560107
- **Course:** COMP3123 – Full Stack Development I, Lab Test 2
- **Live demo:** https://YOUR-VERCEL-URL.vercel.app  <!-- replace after deploying -->
- **GitHub:** https://github.com/YOUR-GITHUB-USERNAME/101560107_comp3123_labtest2  <!-- replace -->

---

## API used

**OpenWeatherMap** (free plan)

| Purpose | Endpoint |
| --- | --- |
| Current weather by city | `GET https://api.openweathermap.org/data/2.5/weather?q={city}&appid={APIkey}` |
| Current weather by location | `GET https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={APIkey}` |
| 5 day / 3 hour forecast | `GET https://api.openweathermap.org/data/2.5/forecast?q={city}&appid={APIkey}` |
| Weather icons | `https://openweathermap.org/img/wn/{icon}@2x.png` ([condition codes](https://openweathermap.org/weather-conditions)) |

Temperatures come back in **Kelvin** (the API default) and are converted in the UI, so the °C/°F switch
does not need a new request.

---

## Features

- **Search** any city (e.g. `London`, `Paris,FR`), plus clickable **recent searches** (saved in `localStorage`).
- **Use my location** button (browser geolocation → lat/lon request).
- **Current weather card:** day, date, live local clock for that city, location, condition icon, temperature,
  condition, feels-like, min/max.
- **5-day forecast strip** built from the 3-hour forecast (daily min/max, midday icon, chance of rain).
- **Today's highlights:** every field from the API response – temperature, feels like, min/max, humidity,
  cloudiness, wind speed + direction (rotating arrow + compass point), visibility, pressure, sea level,
  ground level, rain/snow volume when present.
- **Sunrise/sunset arc** showing where the sun was at observation time and total daylight.
- **Location metadata:** coordinates, timezone (UTC offset), observation time, condition id/icon code,
  city id and data source.
- **Raw API response** panel to compare with the Postman output.
- **°C / °F toggle** (also switches wind to mph and visibility to miles).
- **Dynamic themes:** background colours change for clear, clouds, rain, storm, snow and mist – with a day and night version.
- Friendly error messages (city not found, invalid key, network), loading skeletons, manual refresh,
  responsive layout for phones, Montserrat font from Google Fonts.

---

## React concepts used

| Requirement | Where |
| --- | --- |
| **State** (`useState`) | `App.jsx` (unit, recent searches), `useWeather.js` (weather, forecast, loading, error), `SearchBar.jsx` (input text) |
| **Effects** (`useEffect`) | Fetch Toronto on first load and subscribe/unsubscribe the RxJS stream (`useWeather.js`), save preferences, update the tab title (`App.jsx`), live clock (`useCityClock.js`) |
| **Props** | Data flows from `App` into `CurrentWeatherCard`, `ForecastStrip`, `WeatherDetails`, `DetailItem`, `SearchBar`, `UnitToggle`, `RawResponse` |
| **RxJS Observables** | `weatherService.js` wraps axios calls with `from()`. `useWeather.js` pushes every search into a `Subject` and pipes it through `map → filter → tap → switchMap(forkJoin(current, forecast)) → catchError`. `switchMap` cancels an older request when a newer search arrives. `useCityClock.js` uses `interval()` for the ticking clock. |
| **Custom hooks** | `useWeather`, `useCityClock`, `useStoredState` |
| **HTTP client** | axios |

---

## Project structure

```
src/
├── App.jsx                     # Page layout, unit + recent-search state, geolocation
├── App.css / index.css         # Themes, glass cards, responsive layout
├── components/
│   ├── SearchBar.jsx           # Search form, location button, recent chips
│   ├── UnitToggle.jsx          # °C / °F switch
│   ├── CurrentWeatherCard.jsx  # Big card: day, date, clock, icon, temperature
│   ├── ForecastStrip.jsx       # 5-day forecast
│   ├── WeatherDetails.jsx      # Highlights grid, sunrise/sunset arc, metadata
│   ├── DetailItem.jsx          # One tile in the highlights grid
│   └── RawResponse.jsx         # Collapsible raw JSON
├── hooks/
│   ├── useWeather.js           # RxJS search stream → React state
│   └── useCityClock.js         # RxJS interval clock
├── services/weatherService.js  # axios + RxJS API calls
├── utils/format.js             # Unit conversion, dates in the city's timezone, themes, forecast grouping
└── data/sampleWeather.json     # Sample Postman response (used in demo mode)
```

---

## Setup and running locally

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/YOUR-GITHUB-USERNAME/101560107_comp3123_labtest2.git
cd 101560107_comp3123_labtest2
npm install
cp .env.example .env        # then paste your key into .env
npm run dev                 # http://localhost:5173
```

`.env`:

```
VITE_OPENWEATHER_API_KEY=your_api_key_here
```

Other scripts: `npm run build` (production build into `dist/`), `npm run preview` (serve the build), `npm run lint`.

> Without a key the app runs in **demo mode** and shows the sample Toronto response from the assignment.

## Deploying to Vercel

1. Push the repo to GitHub.
2. In Vercel: **Add New → Project → Import** the repository (framework preset: **Vite**, build command `npm run build`, output `dist`).
3. Under **Environment Variables** add `VITE_OPENWEATHER_API_KEY` with your key.
4. Deploy. (If you add the variable after the first deploy, click **Redeploy** – Vite reads it at build time.)

---

## Screenshots

### Postman – current weather endpoint
![Postman response](screenshots/postman.png)
*`GET /data/2.5/weather?q=Toronto&appid={APIkey}` returns the JSON the app is built around.*

### Home – current weather for Toronto
![Home screen](screenshots/home.png)
*Loads Toronto on start: day, date, live local time, icon, temperature, 5-day forecast and all highlights.*

### Search another city
![Search result](screenshots/search.png)
*Searching a new city updates every section and the background theme matches the new condition.*

### Fahrenheit
![Fahrenheit](screenshots/fahrenheit.png)
*The °F switch converts temperatures, wind (mph) and visibility (mi) without a new request.*

### Error handling
![City not found](screenshots/error.png)
*Unknown cities show a clear message instead of breaking the page.*

### Mobile view
![Mobile](screenshots/mobile.png)
*The layout stacks into one column on phones.*

### Raw API response
![Raw JSON](screenshots/raw.png)
*The collapsible panel shows the exact JSON returned by the API.*

---

## Notes and assumptions

- The project was created with **Vite** (`npm create vite@latest --template react`) because Create React App is deprecated; the app is a standard React 19 app.
- The API key is read from `VITE_OPENWEATHER_API_KEY`. `.env` is git-ignored so the key is never committed. Because this is a front-end-only app, the key is still visible in the browser's network requests – acceptable for a free OpenWeatherMap key, but a real product would proxy requests through a backend.
- New OpenWeatherMap keys can take up to ~2 hours to activate; until then the API returns 401 ("Invalid API key").
- Times (clock, sunrise, sunset, observation) are shown in the **searched city's local time** using the `timezone` offset from the response, not the viewer's time zone.
- The forecast uses the free 5 day / 3 hour endpoint; each day shows the lowest/highest value across its 3-hour slots and the icon closest to midday.
