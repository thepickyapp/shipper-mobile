// constants/theme.ts
export const Colors = {
  // Primary palette — deep rose + warm cream
  primary: '#C94B8B',
  primaryDark: '#9B2D68',
  primaryLight: '#E8799F',
  accent: '#F5A623',
  accentDark: '#D4841A',

  // Neutrals
  background: '#FDF6F0',
  surface: '#FFFFFF',
  surfaceRaised: '#FFEEF5',
  border: '#E8D5DE',
  borderLight: '#F5E8EE',

  // Text
  text: '#1A0A12',
  textSecondary: '#7A5569',
  textMuted: '#B89BAA',
  textOnPrimary: '#FFFFFF',

  // Status
  success: '#27AE60',
  error: '#E74C3C',
  warning: '#F39C12',
  info: '#3498DB',

  // Shipper accent
  shipperAccent: '#6C3FC8',
  shipperLight: '#E8DEFF',
}

export const Typography = {
  display: 'Georgia',         // Elegant serif for headings
  body: 'System',            // System font for body
  mono: 'Courier New',
}

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
}

export const Radii = {
  sm: 6,
  md: 12,
  lg: 20,
  xl: 32,
  full: 999,
}

export const Shadow = {
  sm: {
    shadowColor: '#C94B8B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#C94B8B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#1A0A12',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
}
