// Otterly typography tokens.
// Conservative ADHD-friendly type scale: not too dramatic, plenty of room
// between sizes so users can scan without re-focusing.
//
// Fonts per DESIGN.md (locked 2026-06-03): Fraunces (soft serif) for display
// and warm moments, General Sans (humanist sans) for body and UI, DM Sans
// (tabular) for numbers. Each weight is a distinct family name because React
// Native does not reliably synthesize weights from a single custom family.
// Families are registered by these exact keys in app/_layout.tsx useFonts.

export const typography = {
  fontFamily: {
    // Display + warm moments — Fraunces
    display: 'Fraunces_500Medium',
    displaySemibold: 'Fraunces_600SemiBold',
    displayItalic: 'Fraunces_500Medium_Italic',
    // Body + UI — General Sans
    body: 'GeneralSans-Regular',
    bodyMedium: 'GeneralSans-Medium',
    bodySemibold: 'GeneralSans-Semibold',
    // Numbers — DM Sans (pair with fontVariant: ['tabular-nums'])
    num: 'DMSans_400Regular',
    numMedium: 'DMSans_500Medium',
    numSemibold: 'DMSans_600SemiBold',
    // Legacy aliases (kept so existing references resolve to the brand sans)
    sans: 'GeneralSans-Regular',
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
    snug: 1.4,
    normal: 1.5,
    comfy: 1.6,
    relaxed: 1.75,
  },
} as const;

export type FontSizeToken = keyof typeof typography.fontSize;
