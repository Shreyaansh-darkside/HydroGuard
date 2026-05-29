// src/utils/theme.js
import { getRiskLevel } from './riskEngine';

export { getRiskLevel };

export const colors = {
  bg0: '#0a0f1e',
  bg1: '#0f1629',
  bg2: '#141d35',
  bg3: '#1a2540',
  border: 'rgba(255,255,255,0.07)',
  borderActive: 'rgba(255,255,255,0.15)',
  textPrimary: 'rgba(255,255,255,0.92)',
  textSecondary: 'rgba(255,255,255,0.55)',
  textMuted: 'rgba(255,255,255,0.30)',
  safe: '#1D9E75',
  safeLight: '#5DCAA5',
  safeBg: 'rgba(29,158,117,0.12)',
  safeBorder: 'rgba(29,158,117,0.30)',
  warning: '#EF9F27',
  warningLight: '#FAC775',
  warningBg: 'rgba(239,159,39,0.12)',
  warningBorder: 'rgba(239,159,39,0.30)',
  danger: '#E24B4A',
  dangerLight: '#F09595',
  dangerBg: 'rgba(226,75,74,0.15)',
  dangerBorder: 'rgba(226,75,74,0.35)',
  accent: '#378ADD',
  accentLight: '#85B7EB',
  accentBg: 'rgba(55,138,221,0.12)',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 24 };
export const font = { regular: '400', medium: '500', semibold: '600' };

export const getRiskColors = (score) => {
  const level = getRiskLevel(score);
  if (level === 'high')     return { main: colors.danger,  light: colors.dangerLight,  bg: colors.dangerBg,  border: colors.dangerBorder };
  if (level === 'moderate') return { main: colors.warning, light: colors.warningLight, bg: colors.warningBg, border: colors.warningBorder };
  return                           { main: colors.safe,    light: colors.safeLight,    bg: colors.safeBg,    border: colors.safeBorder };
};
