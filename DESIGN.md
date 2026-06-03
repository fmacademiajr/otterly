# Design System — Otterly

Source of truth for all visual and UI decisions. Read this before any styling work.
Do not deviate without explicit user approval. In QA, flag code that does not match.

## Product Context
- **What this is:** A calm ADHD task-starter. You name a task you have been avoiding, Otterly shrinks it into micro-steps small enough to start, and sits with you while you work.
- **Who it's for:** People with ADHD. Three personas: Mika (27, self-identified, PH, TikTok), Jordan (34, diagnosed, Western dev), Sarah (42, late-diagnosed, parent).
- **Space:** ADHD and executive-function apps, Philippines-first.
- **Project type:** React Native + Expo mobile app (iOS/Android), web dev loop for development.

## The memorable thing
The first time someone opens Otterly, they should feel: **calm, and that starting feels possible.**
Every design decision serves that. Not high-stim, not cute, not clinical.

## Positioning the design must hold
- Warmth, never shame. No streak guilt, no fire, no punitive language.
- Low-stim. Avoid high-stim reds and oranges on primary surfaces.
- Grown-up and capable, not infantilizing. Otterly is the move-forward choice for serious people, not a deficit tool for failing people.
- The category splits into cute-gamified (Finch, Tiimo) and clinical-SaaS (Focusmate, Inflow), and nearly all of them lean purple. Otterly is neither pole, and is deliberately not purple.

## Aesthetic Direction
- **Direction:** Calm, refined-organic. Warm but not cute, grown-up, spacious.
- **Decoration level:** Intentional. Subtle calm-water motif, gentle curves, hairline borders. No patterns, no blobs, no gradients.
- **Brand motif:** The otter and calm water. Otters float calmly and hold hands so they do not drift apart while they sleep, which is body-doubling. Use this as a quiet warmth device (soft wave forms, a restrained otter glyph), never a cartoon mascot.
- **Mood:** A quiet place that lowers the bar. The opposite of the productivity-app adrenaline.
- **Reference scan (2026-06-03):** Finch (cute, sky-blue, mascot), Tiimo (pastel, visual schedule), Inflow (clinical-warm, green, stock photo), Focusmate (productivity SaaS, lavender). Otterly stands apart by being calm-grown-up and teal.

## Typography
- **Display / warm moments:** Fraunces (soft optical serif). Greeting, completion states, hero lines. A serif in an all-sans category is a deliberate risk: it reads warm and capable.
- **Body + UI / labels:** General Sans (humanist sans). High legibility for ADHD readers.
- **Numbers / data:** DM Sans with `font-variant-numeric: tabular-nums`. Progress counts, timers, streaks.
- **Avoid:** Inter, Roboto, Poppins, Space Grotesk, system-ui as a display/body face.
- **Loading:** Fraunces + DM Sans via Google Fonts; General Sans via Fontshare (`https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700`). For RN/Expo, bundle via `expo-font` / `@expo-google-fonts`; General Sans ships as a local font asset.
- **Scale (px, existing tokens):** sm 14, base 16, lg 18, xl 20, 2xl 24, 3xl 30, 4xl 36. Weights: 400 / 500 / 600 / 700.

## Color
- **Approach:** Restrained. One calm hero (teal), one warm anchor accent (sand), neutrals elsewhere. Color is meaningful, not decorative.

### Light (default)
| Role | Hex | Use |
|------|-----|-----|
| background | #FFFFFF | base |
| surface | #FAFAFA | cards |
| surfaceMuted | #F4F4F5 | chips, inset |
| border | #E4E4E7 | hairlines |
| text | #18181B | primary text |
| textMuted | #52525B | secondary |
| textSubtle | #71717A | tertiary, labels |
| primary | #5E8B82 | hero, primary actions (calm water) |
| primaryHover | #4E7670 | hover/press |
| primaryActive | #3F605B | active |
| primarySurface | #EDF4F1 | anchor-moment surface (completion card) |
| accent | #D4A24F | warm anchor moments only (sand) |
| success | #3F7D58 | completion checks |
| warning | #B58A3F | — |
| danger | #A04848 | — |

### Dark
| Role | Hex |
|------|-----|
| background | #14201D |
| surface | #1B2926 |
| surfaceMuted | #20302C |
| border | #2C3A36 |
| text | #F3F5F4 |
| textMuted | #A8B3B0 |
| textSubtle | #7E8A87 |
| primary | #7BA89F |
| primaryHover | #8FB8B0 |
| primarySurface | #1F2D29 |
| accent | #E0B26A |
| success | #5E9E78 |

- **Dark mode strategy:** Redesign surfaces toward a deep teal-slate, lighten the primary and accent, reduce saturation. Do not just invert.
- **Contrast:** Target WCAG AA on text. Verify primary/onPrimary and text-on-surface pairs when finalizing.

## Spacing
- **Base unit:** 4px grid.
- **Density:** Comfortable to spacious. Generous whitespace is an ADHD-friendly feature, not waste.
- **Scale (existing tokens):** xs 4, sm 8, md 12, base 16, lg 24, xl 32, 2xl 48, 3xl 64.

## Layout
- **Approach:** Single column, card-based, one thing at a time. Home shows one active task, no list in v1 (D23).
- **Max content width:** phone-first; cap text measure around 60ch on wide web.
- **Border radius:** sm 4, md 8 (buttons), lg 12 (cards), pill 9999 (chips, checkbox circle, avatar).

## Motion
- **Approach:** Intentional but calm. Gentle entrance fades, no bounce, no playful choreography. Theme switches are instant (no cross-fade), which is fine for a manual toggle.
- **Reanimated:** Prefer entering animations (FadeIn / FadeInDown) over layout animations for web reliability. The completion card uses FadeInDown(450ms).
- **Easing / duration:** enter ease-out, exit ease-in; micro 50-100ms, short 150-250ms, medium 250-400ms.

## Implementation notes
- Tokens live in `packages/design-system/src/tokens/colors.ts` as `colorsLight` + `colorsDark` (both implemented). `colors` aliases the light set.
- Theming is wired: `ThemeProvider` / `useTheme` / `useThemedStyles` in the design-system package. Styled components use `const styles = useThemedStyles(makeStyles)` where `makeStyles = (colors: ThemeColors) => StyleSheet.create({...})`; inline colors come from `useTheme().colors`.
- Theme trigger is a manual Light/Dark toggle in Settings, persisted via AsyncStorage (`otterly.theme`). System-following (useColorScheme) is NOT wired yet — deliberate, matches the ADHD "no surprise switches" principle and keeps it verifiable in the web loop.
- React Navigation chrome (header, tab bar) is themed from the same palette in `app/_layout.tsx` (`ThemedNav`).
- Single-React: a Metro resolver in `apps/mobile/metro.config.js` pins `react`/`react-native` to the app copy so the design-system package's hooks share one dispatcher.
- Component home: shared presentational components in `apps/mobile/src/components/` (e.g. `CompletionCard`); design-system package stays dependency-light (no reanimated, no AsyncStorage — persistence is passed in).

## Decisions Log
| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-06-03 | Initial design system created via /design-consultation | Replaces placeholder tokens. Direction: calm/refined-organic, teal hero, sand accent, Fraunces + General Sans, otter/calm-water motif. Grounded in the 3 personas, the "calm, starting feels possible" memorable thing, and a scan of Finch/Tiimo/Inflow/Focusmate. |
| 2026-06-03 | Fonts + light tokens wired into the app | Fraunces/General Sans/DM Sans loaded; General Sans is the global Text default. Web-verified. |
| 2026-06-03 | Dark mode implemented (supersedes the earlier deferral) | Manual Light/Dark toggle in Settings, persisted. Themed via useTheme/useThemedStyles across all screens + nav chrome. Web-verified both directions. System-following still deferred. |
