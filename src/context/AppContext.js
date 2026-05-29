// src/context/AppContext.js
// Global state: active vehicle, all vehicles, settings
// Any screen can read/update this without passing props down manually

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  loadVehicles,
  loadActiveVehicleId,
  saveActiveVehicleId,
  loadSettings,
  addVehicle,
  updateVehicle,
  deleteVehicle,
  saveSettings,
} from '../utils/storage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [vehicles, setVehicles] = useState([]);
  const [activeVehicleId, setActiveVehicleId] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load everything from storage when the app starts
  useEffect(() => {
    (async () => {
      const [v, id, s] = await Promise.all([
        loadVehicles(),
        loadActiveVehicleId(),
        loadSettings(),
      ]);
      setVehicles(v);
      setActiveVehicleId(id ?? v[0]?.id ?? null);
      setSettings(s);
      setLoading(false);
    })();
  }, []);

  const activeVehicle = vehicles.find(v => v.id === activeVehicleId) ?? null;

  async function handleAddVehicle(data) {
    const newV = await addVehicle(data);
    setVehicles(prev => [...prev, newV]);
    if (!activeVehicleId) {
      setActiveVehicleId(newV.id);
      await saveActiveVehicleId(newV.id);
    }
    return newV;
  }

  async function handleUpdateVehicle(id, updates) {
    await updateVehicle(id, updates);
    setVehicles(prev => prev.map(v => v.id === id ? { ...v, ...updates } : v));
  }

  async function handleDeleteVehicle(id) {
    await deleteVehicle(id);
    const remaining = vehicles.filter(v => v.id !== id);
    setVehicles(remaining);
    if (activeVehicleId === id) {
      const nextId = remaining[0]?.id ?? null;
      setActiveVehicleId(nextId);
      await saveActiveVehicleId(nextId ?? '');
    }
  }

  async function handleSetActiveVehicle(id) {
    setActiveVehicleId(id);
    await saveActiveVehicleId(id);
  }

  async function handleUpdateSettings(updates) {
    const updated = { ...settings, ...updates };
    setSettings(updated);
    await saveSettings(updated);
  }

  return (
    <AppContext.Provider value={{
      vehicles,
      activeVehicle,
      activeVehicleId,
      settings,
      loading,
      addVehicle: handleAddVehicle,
      updateVehicle: handleUpdateVehicle,
      deleteVehicle: handleDeleteVehicle,
      setActiveVehicle: handleSetActiveVehicle,
      updateSettings: handleUpdateSettings,
    }}>
      {children}
    </AppContext.Provider>
  );
}

// Custom hook — use this in any screen: const { activeVehicle } = useApp();
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
