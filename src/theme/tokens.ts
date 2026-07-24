/**
 * ExamFlex-SA Design System v1.0
 * Official Brand Suite - Exact Specifications
 */

export const colors = {
  // Primary Background
  background: '#0A1124',
  backgroundDeep: '#050A16',
  
  // Supporting Dark Layers
  darkNavyStart: '#050A16',
  deepPanelBlue: '#0E1B3D',
  surface: '#0F1A2E',
  surfaceElevated: '#142238',
  
  // Primary Accent - Circuit Cyan
  cyan: '#00E5FF',
  primary: '#00E5FF',
  cyanOverlay: 'rgba(0, 229, 255, 0.35)',
  cyanSoft: 'rgba(0, 229, 255, 0.15)',
  
  // Achievement Accent - Achieve Orange
  orange: '#FF9100',
  accent: '#FF9100',
  orangeOverlay: 'rgba(255, 145, 0, 0.35)',
  
  // Neutrals
  white: '#FFFFFF',
  textPrimary: '#FFFFFF',
  textSecondary: '#8B9DC3',
  textMuted: '#5A6B8A',
  
  // Status Colors
  success: '#00E676',
  error: '#FF5252',
  warning: '#FFD740',
  
  // Borders
  border: 'rgba(0, 229, 255, 0.2)',
  borderHover: 'rgba(0, 229, 255, 0.5)',
  borderActive: '#00E5FF',
  borderCyan: '1px solid #00E5FF',
} as const

export const glow = {
  // Cyan Glows - Primary
  cyan: '0 0 20px #00E5FF',
  cyanSm: '0 0 12px rgba(0, 229, 255, 0.5)',
  cyanLg: '0 0 30px #00E5FF',
  cyanIntense: '0 0 40px #00E5FF, 0 0 80px rgba(0, 229, 255, 0.5)',
  cyanSoft: '0 0 15px rgba(0, 229, 255, 0.3)',
  
  // Orange Glows - Achievement
  orange: '0 0 15px #FF9100',
  orangeSm: '0 0 8px rgba(255, 145, 0, 0.5)',
  orangeLg: '0 0 25px #FF9100',
  
  // Ambient Glows
  cyanAmbient: '0 0 60px rgba(0, 229, 255, 0.3)',
  orangeAmbient: '0 0 40px rgba(255, 145, 0, 0.3)',
  
  // Pedestal/Card Glows
  pedestal: '0 20px 60px rgba(0, 0, 0, 0.5)',
  cardGlow: '0 0 12px rgba(0, 229, 255, 0.3)',
  subtle: '0 0 15px rgba(0, 229, 255, 0.15)',
} as const

export const typography = {
  fontFamily: "'Montserrat', sans-serif",
  
  // Hero Typography
  hero: {
    size: '3.5rem',
    weight: 700,
    lineHeight: 1.1,
    letterSpacing: '0.02em',
  },
  
  // Hierarchy
  h1: {
    size: '2.5rem',
    weight: 700,
    lineHeight: 1.2,
    letterSpacing: '0.01em',
  },
  h2: {
    size: '1.75rem',
    weight: 700,
    lineHeight: 1.3,
    letterSpacing: '0.01em',
  },
  h3: {
    size: '1.375rem',
    weight: 600,
    lineHeight: 1.4,
    letterSpacing: '0',
  },
  h4: {
    size: '1.125rem',
    weight: 600,
    lineHeight: 1.4,
    letterSpacing: '0',
  },
  body: {
    size: '1rem',
    weight: 400,
    lineHeight: 1.6,
    letterSpacing: '0',
  },
  small: {
    size: '0.875rem',
    weight: 400,
    lineHeight: 1.5,
    letterSpacing: '0',
  },
  caption: {
    size: '0.75rem',
    weight: 400,
    lineHeight: 1.4,
    letterSpacing: '0',
  },
  
  // CTA Style - All Caps Bold
  cta: {
    size: '0.875rem',
    weight: 700,
    lineHeight: 1,
    letterSpacing: '0.05em',
    transform: 'uppercase',
  },
} as const

export const radius = {
  sm: '6px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  '2xl': '24px',
  full: '9999px',
} as const

export const gradients = {
  // Background Gradients
  background: 'radial-gradient(circle at center, #0A1124 0%, #050A16 100%)',
  backgroundDark: 'radial-gradient(circle at center, #050A16 0%, #020408 100%)',
  
  // Accent Gradients
  cyanLinear: 'linear-gradient(135deg, #00E5FF 0%, #00B8D4 100%)',
  primary: 'linear-gradient(135deg, #00E5FF 0%, #00B8D4 100%)',
  orangeLinear: 'linear-gradient(135deg, #FF9100 0%, #FF6D00 100%)',
  accent: 'linear-gradient(135deg, #FF9100 0%, #FF6D00 100%)',
  
  // Overlay Gradients (for haze effects)
  cyanHaze: 'radial-gradient(circle, rgba(0, 229, 255, 0.3), transparent 70%)',
  orangeHaze: 'radial-gradient(circle, rgba(255, 145, 0, 0.3), transparent 70%)',
  
  // Surface Gradients
  surface: 'linear-gradient(180deg, #0E1B3D 0%, #0A1124 100%)',
  surfaceElevated: 'linear-gradient(180deg, #142238 0%, #0E1B3D 100%)',
} as const

export const shadows = {
  // Standard Shadows
  sm: '0 2px 8px rgba(0, 0, 0, 0.3)',
  md: '0 4px 20px rgba(0, 0, 0, 0.4)',
  lg: '0 8px 40px rgba(0, 0, 0, 0.5)',
  xl: '0 20px 60px rgba(0, 0, 0, 0.6)',
  
  // Pedestal Shadow
  pedestal: '0 20px 60px rgba(0, 0, 0, 0.5)',
  
  // Card Shadows
  card: '0 4px 20px rgba(0, 0, 0, 0.3)',
  cardHover: '0 8px 30px rgba(0, 0, 0, 0.4), 0 0 20px rgba(0, 229, 255, 0.15)',
  
  // Glow Shadows
  glowCyan: '0 0 20px #00E5FF',
  glowOrange: '0 0 15px #FF9100',
} as const

export const motion = {
  // Timing
  durationFast: 150,
  durationNormal: 250,
  durationSlow: 400,
  durationGlow: 2000,
  
  // Easing - Calm, Intelligent, Futuristic
  easeDefault: 'ease',
  easeSmooth: 'ease-in-out',
  easeGlow: 'ease-in-out',
  
  // Animation Presets
  fadeSlideUp: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, ease: 'ease-out' },
  },
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.25, ease: 'ease-out' },
  },
  pulseGlow: {
    animate: {
      boxShadow: [
        '0 0 15px rgba(0, 229, 255, 0.3)',
        '0 0 25px rgba(0, 229, 255, 0.6)',
        '0 0 15px rgba(0, 229, 255, 0.3)',
      ],
    },
    transition: { duration: 2, ease: 'ease-in-out', repeat: Infinity },
  },
} as const

export const transitions = {
  fast: '150ms ease',
  normal: '250ms ease',
  slow: '400ms ease',
  glow: '2000ms ease-in-out',
} as const

export const spacing = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  '2xl': '3rem',
  '3xl': '4rem',
  '4xl': '6rem',
} as const

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const

// Card Styling - From Brand Suite
export const cardStyle = {
  background: 'rgba(14, 27, 61, 0.6)',
  backdropFilter: 'blur(8px)',
  border: '1px solid rgba(0, 229, 255, 0.3)',
  borderRadius: '16px',
  boxShadow: '0 0 12px rgba(0, 229, 255, 0.3)',
  
  // Hover State
  hover: {
    border: '1px solid rgba(0, 229, 255, 0.5)',
    boxShadow: '0 0 20px rgba(0, 229, 255, 0.4)',
    transform: 'translateY(-2px)',
  },
}

// Banner Layers System
export const bannerLayers = {
  layer1: 'Background gradient',
  layer2: 'Circuit pattern overlay',
  layer3: 'Core object (device/brain)',
  layer4: 'Foreground text + CTA',
}

// Safe Zone Spacing for Banners
export const safeZones = {
  horizontal: '8%',
  vertical: '10%',
}

// Complete Theme Export
export const theme = {
  colors,
  glow,
  typography,
  radius,
  gradients,
  shadows,
  motion,
  transitions,
  spacing,
  breakpoints,
  cardStyle,
  bannerLayers,
  safeZones,
} as const

export type ThemeTokens = typeof theme
