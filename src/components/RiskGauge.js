// src/components/RiskGauge.js
// Animated semicircular arc gauge showing hydroplaning risk score

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { colors, getRiskColors } from '../utils/theme';

// Converts a 0-99 risk score to a point on the arc
function scoreToArcPoint(score, radius = 110) {
  // Arc goes from 180° (left) to 0° (right) — a half circle
  const angle = Math.PI - (score / 99) * Math.PI;
  const cx = 130 + radius * Math.cos(angle);
  const cy = 80 + radius * Math.sin(angle);
  return { cx, cy };
}

// Generates the SVG arc path for a given score (partial semicircle fill)
function buildArcPath(score, radius = 110) {
  const endAngle = Math.PI - (score / 99) * Math.PI;
  const endX = 130 + radius * Math.cos(endAngle);
  const endY = 80 + radius * Math.sin(endAngle);
  // Always starts at left (20, 80) and sweeps right
  return `M20,80 A${radius},${radius} 0 0,1 ${endX.toFixed(2)},${endY.toFixed(2)}`;
}

export default function RiskGauge({ score }) {
  const riskColors = getRiskColors(score);
  const dot = scoreToArcPoint(score);

  return (
    <View style={styles.container}>
      <Text style={styles.gaugeLabel}>HYDROPLANING RISK</Text>

      <Svg width="100%" height={100} viewBox="0 0 260 95">
        {/* Grey background arc */}
        <Path
          d="M20,80 A110,110 0 0,1 240,80"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={12}
          strokeLinecap="round"
        />
        {/* Coloured risk arc */}
        <Path
          d={buildArcPath(score)}
          fill="none"
          stroke={riskColors.main}
          strokeWidth={12}
          strokeLinecap="round"
        />
        {/* Dot at the current position */}
        <Circle
          cx={dot.cx.toFixed(2)}
          cy={dot.cy.toFixed(2)}
          r={7}
          fill={riskColors.main}
        />
      </Svg>

      <Text style={[styles.scoreText, { color: riskColors.light }]}>
        {score}%
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  gaugeLabel: {
    fontSize: 11,
    color: colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  scoreText: {
    fontSize: 40,
    fontWeight: '500',
    marginTop: -8,
  },
});
