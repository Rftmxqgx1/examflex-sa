export const colors = {
  background: '#0A1124',
  backgroundDeep: '#050A16',
  surface: '#0F1A2E',
  surfaceElevated: '#142238',
  cyan: '#00E5FF',
  primary: '#00E5FF',
  orange: '#FF9100',
  accent: '#FF9100',
  white: '#FFFFFF',
  textPrimary: '#FFFFFF',
  textSecondary: '#8B9DC3',
  textMuted: '#5A6B8A',
  success: '#00E676',
  error: '#FF5252',
  warning: '#FFD740',
  border: 'rgba(0, 229, 255, 0.2)',
  borderHover: 'rgba(0, 229, 255, 0.5)',
} as const

export const typography = {
  fontFamily: {
    regular: 'Montserrat',
    medium: 'Montserrat-Medium',
    semiBold: 'Montserrat-SemiBold',
    bold: 'Montserrat-Bold',
  },
  hero: { fontSize: 36, fontWeight: '700' as const, lineHeight: 40 },
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  small: { fontSize: 12, fontWeight: '400' as const, lineHeight: 18 },
  caption: { fontSize: 10, fontWeight: '400' as const, lineHeight: 14 },
} as const

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, '2xl': 48 } as const
export const radius = { sm: 6, md: 12, lg: 16, xl: 20, '2xl': 24, full: 9999 } as const

export const theme = { colors, typography, spacing, radius } as const
export type Theme = typeof theme
