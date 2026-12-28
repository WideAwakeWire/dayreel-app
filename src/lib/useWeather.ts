import { useCallback, useEffect, useState } from 'react';
import { loadPlace, savePlace, loadWeatherCache, saveWeatherCache, fetchWeather, geocode, type Place, type WeatherNow } from '@/lib/weather';

export interface WeatherState {
  weather: WeatherNow | null;
  place: Place | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  searchCity: (q: string) => Promise<boolean>;
  useDeviceLocation: () => void;
}

export function useWeather(): WeatherState {
  const [place, setPlace] = useState<Place | null>(() => loadPlace());
  const [weather, setWeather] = useState<WeatherNow | null>(() => loadWeatherCache());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const applyPlace = useCallback((p: Place | null) => {
    setPlace(p);
    savePlace(p);
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!place) return;
    setLoading(true);
    setError(null);
    fetchWeather(place)
      .then((w) => {
        if (cancelled) return;
        if (w) {
          setWeather(w);
          saveWeatherCache(w);
        } else {
          setError('Weather unavailable — showing sample data.');
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError('Weather unavailable — showing sample data.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [place, tick]);

  const useDeviceLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('Location not available — search for your city instead.');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        applyPlace({
          name: 'My location',
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
          source: 'device',
        });
      },
      () => {
        setLoading(false);
        setError('Location denied — search for your city instead.');
      },
      { timeout: 8000, maximumAge: 300000 },
    );
  }, [applyPlace]);

  const searchCity = useCallback(
    async (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) return false;
      setLoading(true);
      const p = await geocode(trimmed);
      setLoading(false);
      if (!p) {
        setError(`No city found for "${trimmed}".`);
        return false;
      }
      setError(null);
      applyPlace(p);
      return true;
    },
    [applyPlace],
  );

  return { weather, place, loading, error, refresh: () => setTick((t) => t + 1), searchCity, useDeviceLocation };
}
