// src/hooks/useLocation.js
// Tracks GPS speed and coordinates in real time

import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';

export function useLocation() {
  const [speedKmh, setSpeedKmh] = useState(0);
  const [coords, setCoords] = useState(null);     // { latitude, longitude }
  const [hasPermission, setHasPermission] = useState(null);
  const [error, setError] = useState(null);
  const watchRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    async function startTracking() {
      try {
        // Ask the user for location permission
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!mounted) return;

        if (status !== 'granted') {
          setHasPermission(false);
          setError('Location permission denied. Speed tracking unavailable.');
          return;
        }

        setHasPermission(true);

        // Watch position with high accuracy (GPS chip, not just cell tower)
        watchRef.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.BestForNavigation,
            timeInterval: 1000,       // update every 1 second
            distanceInterval: 5,      // or every 5 meters
          },
          (location) => {
            if (!mounted) return;

            // location.coords.speed is in m/s — convert to km/h
            const rawSpeed = location.coords.speed ?? 0;
            const kmh = Math.max(0, Math.round(rawSpeed * 3.6));
            setSpeedKmh(kmh);
            setCoords({
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            });
          }
        );
      } catch (e) {
        if (mounted) setError(e.message);
      }
    }

    startTracking();

    return () => {
      mounted = false;
      watchRef.current?.remove();
    };
  }, []);

  return { speedKmh, coords, hasPermission, error };
}
