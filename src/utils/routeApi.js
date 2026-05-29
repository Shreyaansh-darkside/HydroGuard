// src/utils/routeApi.js
// Predictive route analysis: geocode destination, get the road route,
// then sample weather + risk at points along the way.
//
// APIs used (both have free, keyless or free-tier access):
//  - OpenWeatherMap Geocoding (uses your existing weather API key)
//  - OSRM public routing server (free, no key needed)
//  - OpenWeatherMap weather (your existing key) for each sample point

import { fetchWeather, API_KEY } from './weatherApi';
import { calcRiskScore, getRainLabel } from './riskEngine';

// API key is set once in weatherApi.js and reused here
const GEO_URL = 'https://api.openweathermap.org/geo/1.0/direct';
const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving';

/**
 * Converts a place name (e.g. "Mumbai") into coordinates.
 */
export async function geocodePlace(placeName) {
  try {
    const url = `${GEO_URL}?q=${encodeURIComponent(placeName)}&limit=1&appid=${API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    if (!data || data.length === 0) {
      return { success: false, error: 'Place not found' };
    }
    return {
      success: true,
      latitude: data[0].lat,
      longitude: data[0].lon,
      name: data[0].name,
    };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Gets the driving route between two coordinates using OSRM.
 * Returns the route geometry (array of [lon, lat] points) and total distance.
 */
export async function getRoute(startLat, startLon, endLat, endLon) {
  try {
    // OSRM expects lon,lat order
    const coords = `${startLon},${startLat};${endLon},${endLat}`;
    const url = `${OSRM_URL}/${coords}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.code !== 'Ok' || !data.routes?.length) {
      return { success: false, error: 'Could not find a route' };
    }

    const route = data.routes[0];
    return {
      success: true,
      distanceKm: route.distance / 1000,
      durationMin: route.duration / 60,
      points: route.geometry.coordinates, // [[lon, lat], ...]
    };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Picks evenly-spaced sample points along a route so we don't fetch
 * weather for thousands of coordinates. Default: ~6 samples.
 */
function sampleRoutePoints(points, sampleCount = 6) {
  if (points.length <= sampleCount) return points;
  const step = Math.floor(points.length / (sampleCount - 1));
  const samples = [];
  for (let i = 0; i < points.length; i += step) {
    samples.push(points[i]);
  }
  // Always include the final destination point
  if (samples[samples.length - 1] !== points[points.length - 1]) {
    samples.push(points[points.length - 1]);
  }
  return samples;
}

// Rough distance between two lat/lon points in km (Haversine)
function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * The main function: analyses a full route for hydroplaning risk.
 * Returns an array of segments, each with location, rainfall, risk score,
 * and how far along the route it is.
 */
export async function analyzeRoute({
  startLat, startLon, destination, vehicle, assumedSpeedKmh = 80,
}) {
  // 1. Geocode the destination
  const dest = await geocodePlace(destination);
  if (!dest.success) return { success: false, error: dest.error };

  // 2. Get the road route
  const route = await getRoute(startLat, startLon, dest.latitude, dest.longitude);
  if (!route.success) return { success: false, error: route.error };

  // 3. Sample points along the route
  const samples = sampleRoutePoints(route.points, 6);

  // 4. Fetch weather + compute risk at each sample point
  const segments = [];
  let cumulativeDist = 0;

  for (let i = 0; i < samples.length; i++) {
    const [lon, lat] = samples[i];

    // distance from start to this point
    if (i > 0) {
      const [prevLon, prevLat] = samples[i - 1];
      cumulativeDist += distanceKm(prevLat, prevLon, lat, lon);
    }

    const weather = await fetchWeather(lat, lon);
    const riskScore = calcRiskScore({
      speedKmh: assumedSpeedKmh,
      rainfallMmPerH: weather.rainfallMmPerH,
      treadDepthMm: vehicle?.treadDepthMm ?? 4,
      vehicleType: vehicle?.vehicleType ?? 'sedan',
    });

    segments.push({
      distanceFromStartKm: Math.round(cumulativeDist),
      latitude: lat,
      longitude: lon,
      rainfallMmPerH: weather.rainfallMmPerH,
      rainLabel: getRainLabel(weather.rainfallMmPerH),
      cityName: weather.cityName,
      riskScore,
    });
  }

  return {
    success: true,
    destinationName: dest.name,
    totalDistanceKm: Math.round(route.distanceKm),
    durationMin: Math.round(route.durationMin),
    segments,
    maxRisk: Math.max(...segments.map(s => s.riskScore)),
  };
}
