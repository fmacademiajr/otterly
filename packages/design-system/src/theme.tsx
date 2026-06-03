import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { colorsDark, colorsLight, type ColorScheme, type ThemeColors } from './tokens/colors';

type ThemeContextValue = {
  scheme: ColorScheme;
  colors: ThemeColors;
  setScheme: (scheme: ColorScheme) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  scheme: 'light',
  colors: colorsLight,
  setScheme: () => {},
});

// Persistence lives in the app (it owns AsyncStorage), passed in via initialScheme
// + onSchemeChange. The package stays dependency-light, like CompletionCard does
// with reanimated.
export function ThemeProvider({
  children,
  initialScheme = 'light',
  onSchemeChange,
}: {
  children: ReactNode;
  initialScheme?: ColorScheme;
  onSchemeChange?: (scheme: ColorScheme) => void;
}) {
  const [scheme, setSchemeState] = useState<ColorScheme>(initialScheme);

  const setScheme = useCallback(
    (next: ColorScheme) => {
      setSchemeState(next);
      onSchemeChange?.(next);
    },
    [onSchemeChange],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      scheme,
      colors: scheme === 'dark' ? colorsDark : colorsLight,
      setScheme,
    }),
    [scheme, setScheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

// Recompute a component's StyleSheet only when the active palette changes.
// makeStyles must be a stable (module-level) reference.
export function useThemedStyles<T>(makeStyles: (colors: ThemeColors) => T): T {
  const { colors } = useTheme();
  return useMemo(() => makeStyles(colors), [colors, makeStyles]);
}
