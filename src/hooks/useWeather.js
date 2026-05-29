// src/hooks/useWeather.js
// Fetches and auto-refreshes weather data whenever coordinates change

import { useState, useEffect, useRef } from 'react';
import { fetchWeather } from '../utils/weatherApi';

export function useWeather(coords, refreshIntervalSecs = 120) {
  const [weather, setWeather] = useState({
    rainfallMmPerH: 0,
    description: 'Loading...',
    tempC: null,
    cityName: '',
    success: false,
  });
  const [loading, setLoading] = useState(false);
  const intervalRef = useRef(null);

  async function refresh(lat, lon) {
    setLoading(true);
    const data = await fetchWeather(lat, lon);
    setWeather(data);
    setLoading(false);
  }

  useEffect(() => {
    if (!coords) return;

    // Fetch immediately when coordinates first become available
    refresh(coords.latitude, coords.longitude);

    // Then refresh every N seconds
    intervalRef.current = setInterval(() => {
      refresh(coords.latitude, coords.longitude);
    }, refreshIntervalSecs * 1000);

    return () => clearInterval(intervalRef.current);
  }, [coords?.latitude, coords?.longitude, refreshIntervalSecs]);

  return { weather, loading, refresh: () => coords && refresh(coords.latitude, coords.longitude) };
}
