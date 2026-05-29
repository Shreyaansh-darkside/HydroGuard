// src/utils/weatherApi.js
// Fetches live rainfall data from OpenWeatherMap

// ⚠️  IMPORTANT: Replace this with your own free API key from https://openweathermap.org/api
// Sign up free → go to "API keys" tab → copy your key → paste below
// NOTE: This is the ONLY place you need to set your key — routeApi.js reuses it.
export const API_KEY = 'd3ddde63440d20cb2bd8aac68efd518c';

const BASE_URL = 'https://api.openweathermap.org/data/2.5';

/**
 * Fetches current weather for given coordinates.
 * Returns rainfall in mm/h (last 1 hour), weather description, and temperature.
 */
export async function fetchWeather(latitude, longitude) {
  try {
    const url = `${BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data = await response.json();

    // OpenWeatherMap rain data: data.rain?.['1h'] gives mm in last hour
    const rainfallMmPerH = data.rain?.['1h'] ?? 0;

    return {
      rainfallMmPerH,
      description: data.weather?.[0]?.description ?? 'Unknown',
      tempC: Math.round(data.main?.temp ?? 0),
      humidity: data.main?.humidity ?? 0,
      cityName: data.name ?? '',
      success: true,
    };
  } catch (error) {
    console.warn('Weather fetch failed:', error.message);
    // Return safe defaults so the app still works offline
    return {
      rainfallMmPerH: 0,
      description: 'Unavailable',
      tempC: null,
      humidity: null,
      cityName: '',
      success: false,
      error: error.message,
    };
  }
}
