// Otterly typography tokens.
// Conservative ADHD-friendly type scale: not too dramatic, plenty of room
// between sizes so users can scan without re-focusing.
//
// Font family is TBD — Phase 1 uses platform default. Real font choice
// (Inter? SF Pro? a Filipino-friendly variable font?) is a Week 1 decision.

export const typography = {
  fontFamily: {
    // Use platform defaults until brand font is picked
    sans: 'System',
    mono: 'Menlo',
  },
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

export type FontSizeToken = keyof typeof typography.fontSize;
