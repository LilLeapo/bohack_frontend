import { createTheme, alpha, Shadows } from '@mui/material/styles';

const defaultTheme = createTheme();

const customShadows: Shadows = [...defaultTheme.shadows];

// Premium Design System - Inspired by Vercel/Geist
export const brand = {
  50: '#e6f7ff',
  100: '#b3e8ff',
  200: '#80d9ff',
  300: '#4dc9ff',
  400: '#00f0ff', // Cyan accent
  500: '#0070f3', // Primary blue
  600: '#0060d1',
  700: '#7928ca', // Purple accent
  800: '#5a1e9e',
  900: '#3d1570',
};

export const gray = {
  50: '#ededed',
  100: '#d4d4d4',
  200: '#a3a3a3',
  300: '#888888',
  400: '#666666',
  500: '#444444',
  600: '#333333',
  700: '#1a1a1a',
  800: '#0a0a0a',
  900: '#050505', // Deep black background
};

export const colorSchemes = {
  dark: {
    palette: {
      primary: {
        contrastText: '#050505',
        light: brand[300],
        main: '#ffffff',
        dark: gray[200],
      },
      secondary: {
        main: brand[400],
        light: brand[300],
        dark: brand[500],
      },
      grey: { ...gray },
      divider: 'rgba(255, 255, 255, 0.08)',
      background: {
        default: '#050505',
        paper: 'rgba(20, 20, 20, 0.6)',
      },
      text: {
        primary: '#ededed',
        secondary: '#888888',
      },
      action: {
        hover: 'rgba(255, 255, 255, 0.05)',
        selected: 'rgba(255, 255, 255, 0.1)',
      },
      // Premium card shadow
      baseShadow: '0 4px 24px -1px rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.06)',
    },
  },
};

export const typography = {
  fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  h4: {
    fontSize: defaultTheme.typography.pxToRem(24),
    fontWeight: 600,
    lineHeight: 1.5,
    letterSpacing: '-0.02em',
  },
  body1: {
    fontSize: defaultTheme.typography.pxToRem(14),
  },
  body2: {
    fontSize: defaultTheme.typography.pxToRem(14),
    fontWeight: 400,
  },
  caption: {
    fontSize: defaultTheme.typography.pxToRem(12),
    fontWeight: 400,
  },
};

export const shape = {
  borderRadius: 12,
};

export const shadows = customShadows;
