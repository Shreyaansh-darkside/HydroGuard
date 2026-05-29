// src/components/AlertBanner.js

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, getRiskColors } from '../utils/theme';
import { getRiskLevel, getRiskMessage } from '../utils/riskEngine';

export default function AlertBanner({ score }) {
  const level = getRiskLevel(score);
  const riskColors = getRiskColors(score);
  const message = getRiskMessage(score);

  const iconName =
    level === 'high' ? 'warning' :
    level === 'moderate' ? 'alert-circle' :
    'checkmark-circle';

  return (
    <View style={[styles.box, { backgroundColor: riskColors.bg, borderColor: riskColors.border }]}>
      <Ionicons name={iconName} size={20} color={riskColors.light} style={styles.icon} />
      <View style={styles.content}>
        <Text style={[styles.title, { color: riskColors.light }]}>{message.title}</Text>
        <Text style={styles.body}>{message.body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'flex-start', borderRadius: radius.md, borderWidth: 0.5, padding: spacing.md, gap: 10 },
  icon: { marginTop: 1 },
  content: { flex: 1 },
  title: { fontSize: 13, fontWeight: '500' },
  body: { fontSize: 12, color: colors.textSecondary, marginTop: 3, lineHeight: 18 },
});
