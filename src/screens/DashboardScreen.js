// src/screens/DashboardScreen.js

import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import { useLocation } from '../hooks/useLocation';
import { useWeather } from '../hooks/useWeather';
import { calcRiskScore, getRainLabel, getRiskLevel } from '../utils/riskEngine';
import { getRiskColors, colors, spacing, radius } from '../utils/theme';
import { sendRiskAlert } from '../utils/notifications';
import { speakRiskAlert } from '../utils/speech';

import RiskGauge from '../components/RiskGauge';
import MetricCard from '../components/MetricCard';
import AlertBanner from '../components/AlertBanner';
import TreadBar from '../components/TreadBar';

export default function DashboardScreen({ navigation }) {
  const { activeVehicle, settings, loading: appLoading } = useApp();
  const { speedKmh, coords, hasPermission } = useLocation();
  const { weather, loading: weatherLoading, refresh } = useWeather(
    coords,
    settings?.weatherRefreshSecs ?? 120
  );

  const lastAlertRef = useRef(0);

  const treadDepth = activeVehicle?.treadDepthMm ?? 4;
  const vehicleType = activeVehicle?.vehicleType ?? 'sedan';
  const displaySpeed = settings?.speedUnit === 'mph'
    ? Math.round(speedKmh * 0.621371)
    : speedKmh;
  const speedUnit = settings?.speedUnit === 'mph' ? 'mph' : 'km/h';

  const riskScore = calcRiskScore({
    speedKmh,
    rainfallMmPerH: weather.rainfallMmPerH,
    treadDepthMm: treadDepth,
    vehicleType,
  });

  const riskLevel = getRiskLevel(riskScore);
  const riskColors = getRiskColors(riskScore);

  useEffect(() => {
    const threshold = settings?.alertThreshold ?? 65;
    if (riskScore >= threshold) {
      const now = Date.now();
      if (now - lastAlertRef.current > 3 * 60 * 1000) {
        lastAlertRef.current = now;
        sendRiskAlert(riskScore, riskLevel === 'high' ? 'High Risk' : 'Moderate Risk');
        // Spoken alert (if enabled in settings) so the driver doesn't look down
        if (settings?.voiceAlerts !== false) {
          speakRiskAlert(riskScore);
        }
      }
    }
  }, [riskScore, riskLevel]);

  if (appLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (!activeVehicle) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Ionicons name="car-outline" size={48} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No vehicle set up</Text>
          <Text style={styles.emptyBody}>
            Add your vehicle and tire details to start monitoring hydroplaning risk.
          </Text>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => navigation.navigate('Vehicles')}
          >
            <Text style={styles.ctaText}>Add your vehicle</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const riskLevelLabel =
    riskLevel === 'high' ? 'HIGH RISK' :
    riskLevel === 'moderate' ? 'MODERATE RISK' :
    'LOW RISK';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={weatherLoading}
            onRefresh={refresh}
            tintColor={colors.textMuted}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.appName}>HYDROGUARD</Text>
            <Text style={styles.vehicleName}>{activeVehicle.name}</Text>
          </View>
          <View style={styles.weatherPill}>
            <Ionicons name="cloud-outline" size={14} color={colors.textMuted} />
            <Text style={styles.weatherPillText}>
              {getRainLabel(weather.rainfallMmPerH)}
            </Text>
          </View>
        </View>

        {/* Risk Gauge Card */}
        <View style={[styles.card, styles.gaugeCard]}>
          <RiskGauge score={riskScore} />
          <Text style={[styles.riskLevelLabel, { color: riskColors.light }]}>
            {riskLevelLabel}
          </Text>
        </View>

        {/* Metrics Row */}
        <View style={styles.metricsRow}>
          <MetricCard
            icon="speedometer-outline"
            value={displaySpeed}
            unit={speedUnit}
            label="Speed"
          />
          <MetricCard
            icon="rainy-outline"
            value={weather.rainfallMmPerH.toFixed(1)}
            unit="mm/h"
            label="Rainfall"
          />
        </View>

        {/* Location permission warning */}
        {hasPermission === false && (
          <View style={[styles.card, styles.warningCard]}>
            <Ionicons name="location-off-outline" size={16} color={colors.warningLight} />
            <Text style={styles.warningText}>
              Location permission denied — speed tracking unavailable. Enable in phone Settings.
            </Text>
          </View>
        )}

        {/* Alert Banner */}
        <AlertBanner score={riskScore} />

        {/* Tread Depth */}
        <View style={styles.card}>
          <TreadBar depthMm={treadDepth} />
          <TouchableOpacity
            style={styles.updateTreadBtn}
            onPress={() => navigation.navigate('Vehicles')}
          >
            <Text style={styles.updateTreadText}>Update tread depth →</Text>
          </TouchableOpacity>
        </View>

        {weather.cityName ? (
          <Text style={styles.footer}>
            Weather: {weather.cityName} · {weather.tempC}°C · Pull to refresh
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.bg1 },
  scroll: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md, paddingBottom: 40 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: 12, backgroundColor: colors.bg1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  appName: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, letterSpacing: 2 },
  vehicleName: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  weatherPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  weatherPillText: { fontSize: 12, color: colors.textSecondary },
  card: { backgroundColor: colors.bg2, borderRadius: radius.md, borderWidth: 0.5, borderColor: colors.border, padding: spacing.lg, gap: spacing.md },
  gaugeCard: { alignItems: 'center', paddingTop: 20, paddingBottom: 16 },
  riskLevelLabel: { fontSize: 13, fontWeight: '500', letterSpacing: 1.5, marginTop: -4 },
  metricsRow: { flexDirection: 'row', gap: spacing.md },
  warningCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: colors.warningBg, borderColor: colors.warningBorder },
  warningText: { flex: 1, fontSize: 12, color: colors.warningLight, lineHeight: 18 },
  updateTreadBtn: { paddingTop: 4 },
  updateTreadText: { fontSize: 12, color: colors.accent },
  footer: { fontSize: 11, color: colors.textMuted, textAlign: 'center', marginTop: 4 },
  emptyTitle: { fontSize: 18, fontWeight: '500', color: colors.textPrimary, marginTop: 8 },
  emptyBody: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  ctaButton: { marginTop: 8, backgroundColor: colors.accent, borderRadius: radius.md, paddingHorizontal: 24, paddingVertical: 12 },
  ctaText: { fontSize: 14, fontWeight: '500', color: '#fff' },
});
