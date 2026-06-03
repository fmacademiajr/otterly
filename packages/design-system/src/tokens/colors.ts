// Otterly color tokens. Values per DESIGN.md (locked 2026-06-03):
// calm/refined-organic, muted teal hero, warm sand accent, no purple.
// - Avoid high-stim reds and oranges on primary surfaces.
// - WCAG AA on text.
// Two themes. Light is the default; dark per DESIGN.md "Color > Dark".
// Both share the same keys so themed styles can swap one for the other.

export const colorsLight = {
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

  // Brand — muted teal (calm water)
  primary: '#5E8B82',
  primaryHover: '#4E7670',
  primaryActive: '#3F605B',
  // Soft teal tint for anchor moments (task completion).
  primarySurface: '#EDF4F1',

  // Accent — warm sand for anchor moments only
  accent: '#D4A24F',

  // Semantic
  success: '#3F7D58',
  warning: '#B58A3F',
  danger: '#A04848',

  // Crisis flow surface (per D5 hard-stop)
  crisisSurface: '#1F1B16',
  crisisText: '#FEFCE8',
} as const;

export const colorsDark: { [K in keyof typeof colorsLight]: string } = {
  // Surfaces — deep teal-slate, not pure black
  background: '#14201D',
  surface: '#1B2926',
  surfaceMuted: '#20302C',
  border: '#2C3A36',

  // Text
  text: '#F3F5F4',
  textMuted: '#A8B3B0',
  textSubtle: '#7E8A87',
  textOnPrimary: '#0F1A17',

  // Brand — lifted teal for dark surfaces
  primary: '#7BA89F',
  primaryHover: '#8FB8B0',
  primaryActive: '#A6C4BD',
  primarySurface: '#1F2D29',

  // Accent
  accent: '#E0B26A',

  // Semantic (desaturated for dark)
  success: '#5E9E78',
  warning: '#C9A45C',
  danger: '#C56B6B',

  // Crisis flow stays its own dark surface
  crisisSurface: '#1F1B16',
  crisisText: '#FEFCE8',
};

// `colors` keeps the light palette as the default export so any style that
// has not yet been migrated to themed styles still compiles and renders light.
export const colors = colorsLight;

export type ColorToken = keyof typeof colorsLight;
export type ThemeColors = { [K in keyof typeof colorsLight]: string };
export type ColorScheme = 'light' | 'dark';
