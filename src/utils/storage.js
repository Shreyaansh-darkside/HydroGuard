// src/utils/storage.js
// Saves and loads vehicle/tire data using AsyncStorage (phone's local storage)

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  VEHICLES: 'hydroguard_vehicles',
  ACTIVE_VEHICLE: 'hydroguard_active_vehicle',
  SETTINGS: 'hydroguard_settings',
};

// --- Vehicles ---

export async function loadVehicles() {
  try {
    const json = await AsyncStorage.getItem(KEYS.VEHICLES);
    return json ? JSON.parse(json) : [];
  } catch {
    return [];
  }
}

export async function saveVehicles(vehicles) {
  try {
    await AsyncStorage.setItem(KEYS.VEHICLES, JSON.stringify(vehicles));
  } catch (e) {
    console.warn('Failed to save vehicles:', e);
  }
}

export async function addVehicle(vehicle) {
  const vehicles = await loadVehicles();
  const newVehicle = {
    ...vehicle,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    treadLastChecked: new Date().toISOString(),
  };
  const updated = [...vehicles, newVehicle];
  await saveVehicles(updated);
  return newVehicle;
}

export async function updateVehicle(id, updates) {
  const vehicles = await loadVehicles();
  const updated = vehicles.map(v => v.id === id ? { ...v, ...updates } : v);
  await saveVehicles(updated);
}

export async function deleteVehicle(id) {
  const vehicles = await loadVehicles();
  await saveVehicles(vehicles.filter(v => v.id !== id));
}

// --- Active vehicle ---

export async function loadActiveVehicleId() {
  try {
    return await AsyncStorage.getItem(KEYS.ACTIVE_VEHICLE);
  } catch {
    return null;
  }
}

export async function saveActiveVehicleId(id) {
  try {
    await AsyncStorage.setItem(KEYS.ACTIVE_VEHICLE, id);
  } catch (e) {
    console.warn('Failed to save active vehicle:', e);
  }
}

// --- Settings ---

export const DEFAULT_SETTINGS = {
  speedUnit: 'kmh',           // 'kmh' or 'mph'
  alertThreshold: 65,         // risk score that triggers a push notification
  weatherRefreshSecs: 120,    // how often to refresh weather (seconds)
  voiceAlerts: true,          // speak warnings out loud while driving
};

export async function loadSettings() {
  try {
    const json = await AsyncStorage.getItem(KEYS.SETTINGS);
    return json ? { ...DEFAULT_SETTINGS, ...JSON.parse(json) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings) {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save settings:', e);
  }
}

// --- Helpers ---

export function formatTreadDate(isoString) {
  if (!isoString) return 'Never';
  const d = new Date(isoString);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}
