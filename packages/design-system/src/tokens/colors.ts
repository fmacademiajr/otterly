// Otterly color tokens.
// These are PLACEHOLDER values for Phase 1 development. Real brand palette
// gets picked in Week 1 design pass with the user. Do not ship with these.
//
// Constraints when picking real values (from PRD 5.1, adhd-ph-adaptation.md):
// - Avoid high-stim reds and oranges for primary surfaces.
// - Keep contrast strong enough for accessibility (WCAG AA on text).
// - One muted hero color, one warm accent for anchor moments, neutral grays.

export const colors = {
  // Surfaces
  background: '#FFFFFF',
  surface: '#FAFAFA',
  surfaceMuted: '#F4F4F5',
  border: '#E4E4E7',

  // Text
  text: '#18181B',
  textMuted: '#52525B',
  textSubtle: '#71717A',
  textOnPrimary: '#FFFFFF',

  // Brand (TBD — placeholder muted teal)
  primary: '#5E8B82',
  primaryHover: '#4E7670',
  primaryActive: '#3F605B',
  // Soft teal tint for anchor moments (task completion). Low-stim per PRD 5.1.
  primarySurface: '#EDF4F1',

  // Accent (TBD — placeholder warm amber for anchor moments)
  accent: '#D4A24F',

  // Semantic
  success: '#3F7D58',
  warning: '#B58A3F',
  danger: '#A04848',

  // Crisis flow surface (per D5 hard-stop)
  crisisSurface: '#1F1B16',
  crisisText: '#FEFCE8',
} as const;

export type ColorToken = keyof typeof colors;
