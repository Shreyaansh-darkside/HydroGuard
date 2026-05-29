// src/utils/riskEngine.js

const VEHICLE_WEIGHT_FACTOR = {
  motorcycle: 1.15,
  sedan: 1.0,
  suv: 0.92,
  truck: 0.85,
  van: 0.88,
};

export function calcRiskScore({ speedKmh, rainfallMmPerH, treadDepthMm, vehicleType = 'sedan' }) {
  const speedScore  = Math.min(speedKmh / 110, 1);
  const rainScore   = Math.min(rainfallMmPerH / 25, 1);
  const treadScore  = Math.max(0, (4 - treadDepthMm) / 3);
  const raw = (speedScore * 0.45) + (rainScore * 0.35) + (treadScore * 0.20);
  const weightFactor = VEHICLE_WEIGHT_FACTOR[vehicleType] ?? 1.0;
  return Math.round(Math.min(raw * weightFactor * 100, 99));
}

export function getRiskLevel(score) {
  if (score >= 65) return 'high';
  if (score >= 35) return 'moderate';
  return 'low';
}

export function getRiskMessage(score) {
  if (score >= 65) {
    return {
      title: 'Reduce speed immediately',
      body: 'Your tires may lose road contact. Ease off the throttle gradually — do not brake hard. Avoid sharp steering inputs.',
      action: 'Slow down to below 50 km/h',
    };
  }
  if (score >= 35) {
    return {
      title: 'Caution advised',
      body: 'Conditions are becoming risky. Drive below 60 km/h, increase following distance, and avoid sudden lane changes.',
      action: 'Reduce speed and stay alert',
    };
  }
  return {
    title: 'Conditions are safe',
    body: 'Current speed, rainfall, and tire condition present low hydroplaning risk. Continue monitoring.',
    action: null,
  };
}

export function getTreadStatus(depthMm) {
  if (depthMm >= 6) return { label: 'Excellent', color: 'safe' };
  if (depthMm >= 4) return { label: 'Good', color: 'safe' };
  if (depthMm >= 2.5) return { label: 'Monitor closely', color: 'warning' };
  if (depthMm >= 1.6) return { label: 'Replace soon', color: 'danger' };
  return { label: 'Dangerous — replace now', color: 'danger' };
}

export function getRainLabel(mmPerH) {
  if (mmPerH === 0) return 'Dry';
  if (mmPerH < 2) return 'Light drizzle';
  if (mmPerH < 7) return 'Light rain';
  if (mmPerH < 14) return 'Moderate rain';
  if (mmPerH < 25) return 'Heavy rain';
  return 'Torrential rain';
}

export const VEHICLE_TYPES = [
  { key: 'motorcycle', label: 'Motorcycle' },
  { key: 'sedan', label: 'Sedan / Hatchback' },
  { key: 'suv', label: 'SUV / Crossover' },
  { key: 'van', label: 'Van / Minivan' },
  { key: 'truck', label: 'Truck / Heavy vehicle' },
];
