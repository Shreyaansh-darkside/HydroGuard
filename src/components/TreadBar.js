// src/components/TreadBar.js
// Visual bar showing tire tread depth and status

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../utils/theme';
import { getTreadStatus } from '../utils/riskEngine';

const MAX_TREAD = 8; // mm

export default function TreadBar({ depthMm, label = 'Tread depth' }) {
  const pct = Math.round(((depthMm - 1) / (MAX_TREAD - 1)) * 100);
  const status = getTreadStatus(depthMm);

  const barColor =
    status.color === 'safe' ? colors.safe :
    status.color === 'warning' ? colors.warning :
    colors.danger;

  const labelColor =
    status.color === 'safe' ? colors.safeLight :
    status.color === 'warning' ? colors.warningLight :
    colors.dangerLight;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.status, { color: labelColor }]}>{status.label}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.max(pct, 4)}%`, backgroundColor: barColor }]} />
      </View>
      <Text style={styles.value}>{depthMm.toFixed(1)} mm</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 11,
    color: colors.textMuted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  status: {
    fontSize: 11,
    fontWeight: '500',
  },
  track: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.sm,
  },
  value: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'right',
  },
});
