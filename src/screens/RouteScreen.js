// src/screens/RouteScreen.js
// Predictive route-based warnings — enter a destination, see hydroplaning
// risk forecast along the whole journey before you leave.

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import { useLocation } from '../hooks/useLocation';
import { analyzeRoute } from '../utils/routeApi';
import { speak, speakRouteHazard } from '../utils/speech';
import { colors, spacing, radius, getRiskColors, getRiskLevel } from '../utils/theme';

function SegmentRow({ segment, isFirst, isLast }) {
  const c = getRiskColors(segment.riskScore);
  const level = getRiskLevel(segment.riskScore);
  const levelText = level === 'high' ? 'High' : level === 'moderate' ? 'Moderate' : 'Low';

  return (
    <View style={styles.segmentRow}>
      {/* Timeline dot + line */}
      <View style={styles.timeline}>
        <View style={[styles.dot, { backgroundColor: c.main }]} />
        {!isLast && <View style={styles.line} />}
      </View>

      <View style={styles.segmentContent}>
        <View style={styles.segmentHeader}>
          <Text style={styles.segmentDistance}>
            {isFirst ? 'Start' : isLast ? 'Destination' : `${segment.distanceFromStartKm} km`}
          </Text>
          <View style={[styles.riskPill, { backgroundColor: c.bg, borderColor: c.border }]}>
            <Text style={[styles.riskPillText, { color: c.light }]}>
              {levelText} · {segment.riskScore}%
            </Text>
          </View>
        </View>
        <Text style={styles.segmentMeta}>
          {segment.cityName ? `${segment.cityName} · ` : ''}{segment.rainLabel}
          {segment.rainfallMmPerH > 0 ? ` (${segment.rainfallMmPerH.toFixed(1)} mm/h)` : ''}
        </Text>
      </View>
    </View>
  );
}

export default function RouteScreen() {
  const { activeVehicle } = useApp();
  const { coords } = useLocation();
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  async function handleAnalyze() {
    if (!destination.trim()) {
      return Alert.alert('Enter a destination', 'Type a city or place name to check the route.');
    }
    if (!coords) {
      return Alert.alert(
        'Location needed',
        'We need your current location to plan a route. Make sure location permission is granted and GPS is on.'
      );
    }

    setLoading(true);
    setResult(null);

    const analysis = await analyzeRoute({
      startLat: coords.latitude,
      startLon: coords.longitude,
      destination: destination.trim(),
      vehicle: activeVehicle,
    });

    setLoading(false);

    if (!analysis.success) {
      return Alert.alert('Could not analyze route', analysis.error ?? 'Please try a different destination.');
    }

    setResult(analysis);

    // Voice summary of the route
    const hazard = analysis.segments.find(s => s.riskScore >= 65);
    if (hazard) {
      speakRouteHazard(hazard.distanceFromStartKm, hazard.rainLabel);
    } else if (analysis.maxRisk >= 35) {
      speak('Moderate hydroplaning risk on parts of your route. Drive carefully.');
    } else {
      speak('Your route looks clear. Low hydroplaning risk ahead.');
    }
  }

  const maxRiskColors = result ? getRiskColors(result.maxRisk) : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.screenTitle}>Plan a Route</Text>
        <Text style={styles.subtitle}>
          Check hydroplaning risk along your journey before you set off.
        </Text>

        {/* Destination input */}
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Destination</Text>
          <View style={styles.inputRow}>
            <Ionicons name="location-outline" size={18} color={colors.textMuted} />
            <TextInput
              style={styles.input}
              value={destination}
              onChangeText={setDestination}
              placeholder="e.g. Mumbai, or Connaught Place"
              placeholderTextColor={colors.textMuted}
              returnKeyType="search"
              onSubmitEditing={handleAnalyze}
            />
          </View>
          <TouchableOpacity
            style={[styles.analyzeBtn, loading && { opacity: 0.6 }]}
            onPress={handleAnalyze}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="navigate" size={16} color="#fff" />
                <Text style={styles.analyzeBtnText}>Analyze route</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {loading && (
          <Text style={styles.loadingHint}>
            Checking weather along your route… this can take a few seconds.
          </Text>
        )}

        {/* Results */}
        {result && (
          <>
            {/* Summary card */}
            <View style={[styles.summaryCard, { borderColor: maxRiskColors.border }]}>
              <View style={styles.summaryTop}>
                <View>
                  <Text style={styles.summaryDest}>{result.destinationName}</Text>
                  <Text style={styles.summaryMeta}>
                    {result.totalDistanceKm} km · ~{result.durationMin} min drive
                  </Text>
                </View>
                <View style={[styles.maxRiskBadge, { backgroundColor: maxRiskColors.bg }]}>
                  <Text style={[styles.maxRiskNum, { color: maxRiskColors.light }]}>
                    {result.maxRisk}%
                  </Text>
                  <Text style={[styles.maxRiskLabel, { color: maxRiskColors.light }]}>
                    peak risk
                  </Text>
                </View>
              </View>

              {result.maxRisk >= 65 ? (
                <View style={styles.summaryWarning}>
                  <Ionicons name="warning" size={16} color={colors.dangerLight} />
                  <Text style={[styles.summaryWarningText, { color: colors.dangerLight }]}>
                    High-risk conditions on this route. Consider delaying or driving slowly.
                  </Text>
                </View>
              ) : result.maxRisk >= 35 ? (
                <View style={styles.summaryWarning}>
                  <Ionicons name="alert-circle" size={16} color={colors.warningLight} />
                  <Text style={[styles.summaryWarningText, { color: colors.warningLight }]}>
                    Moderate risk in places. Stay alert and reduce speed in rain.
                  </Text>
                </View>
              ) : (
                <View style={styles.summaryWarning}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.safeLight} />
                  <Text style={[styles.summaryWarningText, { color: colors.safeLight }]}>
                    Route looks clear with low hydroplaning risk.
                  </Text>
                </View>
              )}
            </View>

            {/* Segment timeline */}
            <View style={styles.timelineCard}>
              <Text style={styles.timelineTitle}>Risk along the way</Text>
              {result.segments.map((seg, i) => (
                <SegmentRow
                  key={i}
                  segment={seg}
                  isFirst={i === 0}
                  isLast={i === result.segments.length - 1}
                />
              ))}
            </View>

            <TouchableOpacity
              style={styles.replayBtn}
              onPress={() => {
                const hazard = result.segments.find(s => s.riskScore >= 65);
                if (hazard) speakRouteHazard(hazard.distanceFromStartKm, hazard.rainLabel);
                else speak('Your route looks clear. Low hydroplaning risk ahead.');
              }}
            >
              <Ionicons name="volume-high-outline" size={16} color={colors.accentLight} />
              <Text style={styles.replayBtnText}>Replay voice summary</Text>
            </TouchableOpacity>
          </>
        )}

        {!result && !loading && (
          <View style={styles.emptyHint}>
            <Ionicons name="map-outline" size={36} color={colors.textMuted} />
            <Text style={styles.emptyHintText}>
              Enter a destination above to see a hydroplaning risk forecast for your trip.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.bg1 },
  scroll: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md, paddingBottom: 40 },
  screenTitle: { fontSize: 22, fontWeight: '500', color: colors.textPrimary },
  subtitle: { fontSize: 13, color: colors.textSecondary, lineHeight: 19, marginTop: -4 },
  inputCard: { backgroundColor: colors.bg2, borderRadius: radius.md, borderWidth: 0.5, borderColor: colors.border, padding: spacing.lg, gap: spacing.md },
  inputLabel: { fontSize: 11, color: colors.textMuted, letterSpacing: 1, textTransform: 'uppercase' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.bg1, borderRadius: radius.sm, borderWidth: 0.5, borderColor: colors.border, paddingHorizontal: 12 },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: colors.textPrimary },
  analyzeBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.accent, borderRadius: radius.sm, paddingVertical: 12 },
  analyzeBtnText: { fontSize: 14, fontWeight: '500', color: '#fff' },
  loadingHint: { fontSize: 12, color: colors.textMuted, textAlign: 'center', lineHeight: 18 },
  summaryCard: { backgroundColor: colors.bg2, borderRadius: radius.md, borderWidth: 0.5, padding: spacing.lg, gap: spacing.md },
  summaryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  summaryDest: { fontSize: 16, fontWeight: '500', color: colors.textPrimary },
  summaryMeta: { fontSize: 13, color: colors.textMuted, marginTop: 3 },
  maxRiskBadge: { borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center' },
  maxRiskNum: { fontSize: 20, fontWeight: '500' },
  maxRiskLabel: { fontSize: 10, marginTop: -2 },
  summaryWarning: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderTopWidth: 0.5, borderTopColor: colors.border, paddingTop: spacing.md },
  summaryWarningText: { flex: 1, fontSize: 13, lineHeight: 19 },
  timelineCard: { backgroundColor: colors.bg2, borderRadius: radius.md, borderWidth: 0.5, borderColor: colors.border, padding: spacing.lg },
  timelineTitle: { fontSize: 13, fontWeight: '500', color: colors.textSecondary, marginBottom: spacing.md, textTransform: 'uppercase', letterSpacing: 0.8 },
  segmentRow: { flexDirection: 'row', gap: 12 },
  timeline: { alignItems: 'center', width: 14 },
  dot: { width: 12, height: 12, borderRadius: 6, marginTop: 3 },
  line: { width: 2, flex: 1, backgroundColor: colors.border, marginVertical: 2 },
  segmentContent: { flex: 1, paddingBottom: spacing.lg },
  segmentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  segmentDistance: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  riskPill: { borderRadius: radius.sm, borderWidth: 0.5, paddingHorizontal: 10, paddingVertical: 4 },
  riskPillText: { fontSize: 11, fontWeight: '500' },
  segmentMeta: { fontSize: 12, color: colors.textMuted, marginTop: 3 },
  replayBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.accentBg, borderRadius: radius.sm, paddingVertical: 12 },
  replayBtnText: { fontSize: 13, color: colors.accentLight, fontWeight: '500' },
  emptyHint: { alignItems: 'center', gap: 12, paddingVertical: 40 },
  emptyHintText: { fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 20, maxWidth: 260 },
});
