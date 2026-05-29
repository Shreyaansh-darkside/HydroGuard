// src/screens/SettingsScreen.js
// App preferences: speed unit, alert threshold, weather refresh rate

import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import { colors, spacing, radius } from '../utils/theme';
import { speak } from '../utils/speech';

function SettingRow({ icon, label, description, right }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <Ionicons name={icon} size={18} color={colors.textSecondary} style={styles.rowIcon} />
        <View>
          <Text style={styles.rowLabel}>{label}</Text>
          {description ? <Text style={styles.rowDesc}>{description}</Text> : null}
        </View>
      </View>
      {right}
    </View>
  );
}

function SectionHeader({ title }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

export default function SettingsScreen() {
  const { settings, updateSettings } = useApp();
  if (!settings) return null;

  const isMph = settings.speedUnit === 'mph';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.screenTitle}>Settings</Text>

        {/* Display */}
        <SectionHeader title="Display" />
        <View style={styles.card}>
          <SettingRow
            icon="speedometer-outline"
            label="Speed unit"
            description={isMph ? 'Miles per hour (mph)' : 'Kilometres per hour (km/h)'}
            right={
              <View style={styles.toggleRow}>
                <Text style={styles.toggleLabel}>km/h</Text>
                <Switch
                  value={isMph}
                  onValueChange={v => updateSettings({ speedUnit: v ? 'mph' : 'kmh' })}
                  thumbColor={colors.accentLight}
                  trackColor={{ true: colors.accent, false: colors.bg3 }}
                />
                <Text style={styles.toggleLabel}>mph</Text>
              </View>
            }
          />
        </View>

        {/* Alerts */}
        <SectionHeader title="Alerts" />
        <View style={styles.card}>
          <Text style={styles.subLabel}>Notification threshold</Text>
          <Text style={styles.subDesc}>
            Send a push notification when risk exceeds this score.
          </Text>
          <View style={styles.thresholdRow}>
            {[35, 50, 65, 80].map(val => (
              <TouchableOpacity
                key={val}
                style={[
                  styles.thresholdChip,
                  settings.alertThreshold === val && styles.thresholdChipActive,
                ]}
                onPress={() => updateSettings({ alertThreshold: val })}
              >
                <Text style={[
                  styles.thresholdText,
                  settings.alertThreshold === val && styles.thresholdTextActive,
                ]}>
                  {val}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.thresholdHint}>
            Current: alert when risk &gt; {settings.alertThreshold}%
          </Text>
        </View>

        <View style={styles.card}>
          <SettingRow
            icon="volume-high-outline"
            label="Voice alerts"
            description="Speak warnings out loud while driving"
            right={
              <Switch
                value={settings.voiceAlerts !== false}
                onValueChange={v => updateSettings({ voiceAlerts: v })}
                thumbColor={colors.accentLight}
                trackColor={{ true: colors.accent, false: colors.bg3 }}
              />
            }
          />
          <TouchableOpacity
            style={styles.testVoiceBtn}
            onPress={() => speak('Warning. High hydroplaning risk. Slow down and avoid sharp turns.')}
          >
            <Ionicons name="play-outline" size={15} color={colors.accentLight} />
            <Text style={styles.testVoiceText}>Test voice alert</Text>
          </TouchableOpacity>
        </View>

        {/* Weather */}
        <SectionHeader title="Weather" />
        <View style={styles.card}>
          <Text style={styles.subLabel}>Refresh interval</Text>
          <Text style={styles.subDesc}>
            How often to fetch updated rainfall data. More frequent = more accurate but uses more data.
          </Text>
          <View style={styles.thresholdRow}>
            {[
              { label: '1 min', val: 60 },
              { label: '2 min', val: 120 },
              { label: '5 min', val: 300 },
            ].map(opt => (
              <TouchableOpacity
                key={opt.val}
                style={[
                  styles.thresholdChip,
                  settings.weatherRefreshSecs === opt.val && styles.thresholdChipActive,
                ]}
                onPress={() => updateSettings({ weatherRefreshSecs: opt.val })}
              >
                <Text style={[
                  styles.thresholdText,
                  settings.weatherRefreshSecs === opt.val && styles.thresholdTextActive,
                ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* About */}
        <SectionHeader title="About" />
        <View style={styles.card}>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>App version</Text>
            <Text style={styles.aboutValue}>1.0.0</Text>
          </View>
          <View style={[styles.aboutRow, styles.aboutRowBorder]}>
            <Text style={styles.aboutLabel}>Weather data</Text>
            <Text style={styles.aboutValue}>OpenWeatherMap</Text>
          </View>
          <View style={[styles.aboutRow, styles.aboutRowBorder]}>
            <Text style={styles.aboutLabel}>GPS library</Text>
            <Text style={styles.aboutValue}>expo-location</Text>
          </View>
        </View>

        {/* API key reminder */}
        <View style={styles.apiReminder}>
          <Ionicons name="key-outline" size={16} color={colors.warningLight} />
          <Text style={styles.apiReminderText}>
            Remember to add your OpenWeatherMap API key in{' '}
            <Text style={styles.codeInline}>src/utils/weatherApi.js</Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.bg1 },
  scroll: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md, paddingBottom: 40 },
  screenTitle: { fontSize: 22, fontWeight: '500', color: colors.textPrimary, marginBottom: 4 },
  sectionHeader: { fontSize: 11, fontWeight: '500', color: colors.textMuted, letterSpacing: 1.2, textTransform: 'uppercase', marginTop: 4 },
  card: { backgroundColor: colors.bg2, borderRadius: radius.md, borderWidth: 0.5, borderColor: colors.border, padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  rowIcon: { marginRight: 12 },
  rowLabel: { fontSize: 14, color: colors.textPrimary },
  rowDesc: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  toggleLabel: { fontSize: 12, color: colors.textSecondary },
  subLabel: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  subDesc: { fontSize: 12, color: colors.textMuted, lineHeight: 18, marginTop: -4 },
  thresholdRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  thresholdChip: { borderWidth: 0.5, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 16, paddingVertical: 8 },
  thresholdChipActive: { backgroundColor: colors.accentBg, borderColor: colors.accent },
  thresholdText: { fontSize: 13, color: colors.textSecondary },
  thresholdTextActive: { color: colors.accentLight, fontWeight: '500' },
  thresholdHint: { fontSize: 11, color: colors.textMuted },
  testVoiceBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.accentBg, borderRadius: radius.sm, paddingVertical: 10 },
  testVoiceText: { fontSize: 13, color: colors.accentLight, fontWeight: '500' },
  aboutRow: { flexDirection: 'row', justifyContent: 'space-between' },
  aboutRowBorder: { borderTopWidth: 0.5, borderTopColor: colors.border, paddingTop: spacing.md },
  aboutLabel: { fontSize: 13, color: colors.textSecondary },
  aboutValue: { fontSize: 13, color: colors.textMuted },
  apiReminder: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: colors.warningBg, borderRadius: radius.md, borderWidth: 0.5, borderColor: colors.warningBorder, padding: spacing.md },
  apiReminderText: { flex: 1, fontSize: 12, color: colors.warningLight, lineHeight: 18 },
  codeInline: { fontFamily: 'monospace', fontSize: 11 },
});
