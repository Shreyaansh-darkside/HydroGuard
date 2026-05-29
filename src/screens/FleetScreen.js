// src/screens/FleetScreen.js

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import { colors, spacing, radius, getRiskColors } from '../utils/theme';
import { calcRiskScore, getRainLabel, getRiskLevel, VEHICLE_TYPES } from '../utils/riskEngine';

const DEMO_FLEET = [
  { id: 'f1', name: 'Truck 01 — Ahmed', vehicleType: 'truck', treadDepthMm: 2.1, speedKmh: 85, rainfallMmPerH: 12 },
  { id: 'f2', name: 'Sedan 03 — Priya', vehicleType: 'sedan', treadDepthMm: 5.5, speedKmh: 60, rainfallMmPerH: 12 },
  { id: 'f3', name: 'Van 02 — Carlos', vehicleType: 'van', treadDepthMm: 3.2, speedKmh: 72, rainfallMmPerH: 12 },
  { id: 'f4', name: 'SUV 04 — Meera', vehicleType: 'suv', treadDepthMm: 6.8, speedKmh: 40, rainfallMmPerH: 12 },
  { id: 'f5', name: 'Sedan 05 — Raj', vehicleType: 'sedan', treadDepthMm: 1.8, speedKmh: 95, rainfallMmPerH: 12 },
];

function RiskBadge({ score }) {
  const level = getRiskLevel(score);
  const c = getRiskColors(score);
  const label = level === 'high' ? 'HIGH' : level === 'moderate' ? 'MOD' : 'LOW';
  return (
    <View style={[styles.badge, { backgroundColor: c.bg, borderColor: c.border }]}>
      <Text style={[styles.badgeText, { color: c.light }]}>{label}</Text>
      <Text style={[styles.badgeScore, { color: c.light }]}>{score}%</Text>
    </View>
  );
}

export default function FleetScreen() {
  const { vehicles } = useApp();
  const [sortBy, setSortBy] = useState('risk');
  const currentRainfall = 12;

  const allVehicles = [...vehicles, ...DEMO_FLEET].map(v => ({
    ...v,
    riskScore: calcRiskScore({
      speedKmh: v.speedKmh ?? 0,
      rainfallMmPerH: currentRainfall,
      treadDepthMm: v.treadDepthMm ?? 4,
      vehicleType: v.vehicleType ?? 'sedan',
    }),
  }));

  const sorted = [...allVehicles].sort((a, b) =>
    sortBy === 'risk' ? b.riskScore - a.riskScore : a.name.localeCompare(b.name)
  );

  const highRiskCount = sorted.filter(v => v.riskScore >= 65).length;
  const avgRisk = Math.round(sorted.reduce((s, v) => s + v.riskScore, 0) / Math.max(sorted.length, 1));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Fleet Monitor</Text>
          <View style={styles.weatherPill}>
            <Ionicons name="rainy-outline" size={13} color={colors.textMuted} />
            <Text style={styles.weatherPillText}>{getRainLabel(currentRainfall)}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{sorted.length}</Text>
            <Text style={styles.statLabel}>Total vehicles</Text>
          </View>
          <View style={[styles.statCard, highRiskCount > 0 && { borderColor: colors.dangerBorder }]}>
            <Text style={[styles.statNumber, highRiskCount > 0 && { color: colors.dangerLight }]}>
              {highRiskCount}
            </Text>
            <Text style={styles.statLabel}>High risk</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{avgRisk}%</Text>
            <Text style={styles.statLabel}>Avg. risk</Text>
          </View>
        </View>

        <View style={styles.sortRow}>
          <Text style={styles.sortLabel}>Sort by:</Text>
          {['risk', 'name'].map(opt => (
            <TouchableOpacity
              key={opt}
              style={[styles.sortChip, sortBy === opt && styles.sortChipActive]}
              onPress={() => setSortBy(opt)}
            >
              <Text style={[styles.sortChipText, sortBy === opt && styles.sortChipTextActive]}>
                {opt === 'risk' ? 'Risk level' : 'Name'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.demoNotice}>
          <Ionicons name="information-circle-outline" size={14} color={colors.textMuted} />
          <Text style={styles.demoText}>
            Some entries are demo data. In production, real drivers' data would sync via your backend.
          </Text>
        </View>

        {sorted.map(v => {
          const typeLabel = VEHICLE_TYPES.find(t => t.key === v.vehicleType)?.label ?? v.vehicleType;
          return (
            <View key={v.id} style={styles.vehicleCard}>
              <View style={styles.vehicleLeft}>
                <Text style={styles.vehicleName}>{v.name}</Text>
                <Text style={styles.vehicleMeta}>
                  {typeLabel} · {Number(v.treadDepthMm).toFixed(1)}mm tread
                  {v.speedKmh != null ? ` · ${v.speedKmh} km/h` : ''}
                </Text>
              </View>
              <RiskBadge score={v.riskScore} />
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.bg1 },
  scroll: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  screenTitle: { fontSize: 22, fontWeight: '500', color: colors.textPrimary },
  weatherPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  weatherPillText: { fontSize: 12, color: colors.textSecondary },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  statCard: { flex: 1, backgroundColor: colors.bg2, borderRadius: radius.md, borderWidth: 0.5, borderColor: colors.border, padding: spacing.md, alignItems: 'center' },
  statNumber: { fontSize: 22, fontWeight: '500', color: colors.textPrimary },
  statLabel: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sortLabel: { fontSize: 12, color: colors.textMuted },
  sortChip: { borderWidth: 0.5, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 6 },
  sortChipActive: { backgroundColor: colors.accentBg, borderColor: colors.accent },
  sortChipText: { fontSize: 12, color: colors.textSecondary },
  sortChipTextActive: { color: colors.accentLight },
  demoNotice: { flexDirection: 'row', gap: 6, alignItems: 'flex-start', backgroundColor: colors.bg2, borderRadius: radius.sm, padding: spacing.md, borderWidth: 0.5, borderColor: colors.border },
  demoText: { fontSize: 11, color: colors.textMuted, flex: 1, lineHeight: 17 },
  vehicleCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.bg2, borderRadius: radius.md, borderWidth: 0.5, borderColor: colors.border, padding: spacing.md },
  vehicleLeft: { flex: 1, marginRight: spacing.md },
  vehicleName: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  vehicleMeta: { fontSize: 12, color: colors.textMuted, marginTop: 3 },
  badge: { borderRadius: radius.sm, borderWidth: 0.5, paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center', minWidth: 56 },
  badgeText: { fontSize: 10, fontWeight: '600', letterSpacing: 0.8 },
  badgeScore: { fontSize: 14, fontWeight: '500', marginTop: 1 },
});
