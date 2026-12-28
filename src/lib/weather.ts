export interface Place {
  name: string;
  lat: number;
  lon: number;
  source: 'device' | 'city' | 'sample';
}

export interface WeatherNow {
  tempC: number;
  feelsC: number;
  code: number;
  windKmh: number;
  humidity: number;
  rainPct: number | null;
  aqi: number | null;
  place: string;
  fetchedAt: number;
}

const PLACE_KEY = 'dayreel:place';
const WX_KEY = 'dayreel:weather';

export function loadPlace(): Place | null {
  try {
    const raw = localStorage.getItem(PLACE_KEY);
    return raw ? (JSON.parse(raw) as Place) : null;
  } catch {
    return null;
  }
}

export function savePlace(p: Place | null) {
  try {
    if (p) localStorage.setItem(PLACE_KEY, JSON.stringify(p));
    else localStorage.removeItem(PLACE_KEY);
  } catch {
    // ignore
  }
}

export function loadWeatherCache(): WeatherNow | null {
  try {
    const raw = localStorage.getItem(WX_KEY);
    if (!raw) return null;
    const w = JSON.parse(raw) as WeatherNow;
    if (Date.now() - w.fetchedAt > 6 * 60 * 60 * 1000) return null;
    return w;
  } catch {
    return null;
  }
}

export function saveWeatherCache(w: WeatherNow) {
  try {
    localStorage.setItem(WX_KEY, JSON.stringify(w));
  } catch {
    // ignore
  }
}

export async function geocode(query: string): Promise<Place | null> {
  try {
    const r = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`,
    );
    if (!r.ok) return null;
    const j = await r.json();
    const g = j?.results?.[0];
    if (!g || typeof g.latitude !== 'number' || typeof g.longitude !== 'number') return null;
    return {
      name: [g.name, g.admin1, g.country].filter(Boolean).join(', '),
      lat: g.latitude,
      lon: g.longitude,
      source: 'city',
    };
  } catch {
    return null;
  }
}

export async function fetchWeather(place: Place): Promise<WeatherNow | null> {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}` +
      '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m' +
      '&daily=precipitation_probability_max&forecast_days=1&timezone=auto';
    const r = await fetch(url);
    if (!r.ok) return null;
    const j = await r.json();
    const cur = j?.current;
    if (!cur || typeof cur.temperature_2m !== 'number') return null;
    let aqi: number | null = null;
    try {
      const ar = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${place.lat}&longitude=${place.lon}&current=us_aqi&timezone=auto`,
      );
      if (ar.ok) {
        const aj = await ar.json();
        const v = aj?.current?.us_aqi;
        aqi = typeof v === 'number' ? v : null;
      }
    } catch {
      // AQI is optional
    }
    return {
      tempC: cur.temperature_2m,
      feelsC: typeof cur.apparent_temperature === 'number' ? cur.apparent_temperature : cur.temperature_2m,
      code: typeof cur.weather_code === 'number' ? cur.weather_code : 0,
      windKmh: typeof cur.wind_speed_10m === 'number' ? cur.wind_speed_10m : 0,
      humidity: typeof cur.relative_humidity_2m === 'number' ? cur.relative_humidity_2m : 0,
      rainPct: Array.isArray(j?.daily?.precipitation_probability_max) ? j.daily.precipitation_probability_max[0] : null,
      aqi,
      place: place.name,
      fetchedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

export function weatherEmoji(code: number): string {
  if (code === 0) return '☀️';
  if (code <= 2) return '⛅';
  if (code === 3) return '☁️';
  if (code <= 48) return '🌫️';
  if (code <= 57) return '🌦️';
  if (code <= 67) return '🌧️';
  if (code <= 77) return '🌨️';
  if (code <= 82) return '🌧️';
  if (code <= 86) return '🌨️';
  return '⛈️';
}

export function weatherLabel(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code <= 48) return 'Fog';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  return 'Thunderstorm';
}

export function aqiLabel(aqi: number): string {
  if (aqi <= 50) return '(Good)';
  if (aqi <= 100) return '(Moderate)';
  if (aqi <= 150) return '(Unhealthy for sensitive groups)';
  return '(Unhealthy)';
}
