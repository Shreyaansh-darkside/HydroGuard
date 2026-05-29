// src/components/MetricCard.js
// Small card showing a single data point (speed, rainfall, tread)

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../utils/theme';

export default function MetricCard({ icon, value, unit, label, valueColor }) {
  return (
    <View style={styles.card}>
      <Ionicons name={icon} size={20} color={colors.textMuted} style={styles.icon} />
      <View style={styles.row}>
        <Text style={[styles.value, valueColor ? { color: valueColor } : null]}>
          {value}
        </Text>
        {unit ? <Text style={styles.unit}>{unit}</Text> : null}
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.bg2,
    borderRadius: radius.md,
    borderWidth: 0.5,
    borderColor: colors.border,
    padding: spacing.md,
  },
  icon: {
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
  },
  value: {
    fontSize: 22,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  unit: {
    fontSize: 12,
    color: colors.textMuted,
  },
  label: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 3,
  },
});
