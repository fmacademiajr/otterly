import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import {
  Fraunces_400Regular,
  Fraunces_500Medium,
  Fraunces_600SemiBold,
  Fraunces_500Medium_Italic,
} from '@expo-google-fonts/fraunces';
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
} from '@expo-google-fonts/dm-sans';
import { useFonts } from 'expo-font';
import { Stack, router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useMemo, useState } from 'react';
import { Platform, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ThemeProvider as OtterlyThemeProvider,
  useTheme as useOtterlyTheme,
  type ColorScheme,
} from '@otterly/design-system';
import 'react-native-reanimated';

const THEME_KEY = 'otterly.theme';

// General Sans is the body font (DESIGN.md). Set it as the default for every
// <Text> so unstyled body copy matches the system without per-component edits.
// Weighted/display/number text overrides fontFamily with the right family.
const TextAny = Text as unknown as { defaultProps?: { style?: unknown } };
TextAny.defaultProps = TextAny.defaultProps ?? {};
TextAny.defaultProps.style = [{ fontFamily: 'GeneralSans-Regular' }];

// Without a handler, reminders that fire while the app is foregrounded are
// silently suppressed — the user gets nothing, with no pattern they can see.
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    'GeneralSans-Regular': require('../assets/fonts/GeneralSans-Regular.ttf'),
    'GeneralSans-Medium': require('../assets/fonts/GeneralSans-Medium.ttf'),
    'GeneralSans-Semibold': require('../assets/fonts/GeneralSans-Semibold.ttf'),
    Fraunces_400Regular,
    Fraunces_500Medium,
    Fraunces_600SemiBold,
    Fraunces_500Medium_Italic,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    ...FontAwesome.font,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  // Load the persisted theme choice before first paint so we don't flash light.
  const [themeReady, setThemeReady] = useState(false);
  const [initialScheme, setInitialScheme] = useState<ColorScheme>('light');
  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then((v) => {
        if (v === 'light' || v === 'dark') setInitialScheme(v);
      })
      .finally(() => setThemeReady(true));
  }, []);

  useEffect(() => {
    if (loaded && themeReady) {
      SplashScreen.hideAsync();
    }
  }, [loaded, themeReady]);

  if (!loaded || !themeReady) {
    return null;
  }

  return <RootLayoutNav initialScheme={initialScheme} />;
}

function RootLayoutNav({ initialScheme }: { initialScheme: ColorScheme }) {
  return (
    <OtterlyThemeProvider
      initialScheme={initialScheme}
      onSchemeChange={(s) => {
        AsyncStorage.setItem(THEME_KEY, s).catch(() => {});
      }}
    >
      <ThemedNav />
    </OtterlyThemeProvider>
  );
}

// Routes reminder taps to the URL in the notification payload. Lives in its
// own component because useLastNotificationResponse crashes on web at mount
// (no web implementation) — render this on native only.
function NotificationTapRouter() {
  const lastResponse = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const url = lastResponse?.notification.request.content.data?.url;
    if (typeof url === 'string') router.push(url as never);
  }, [lastResponse]);
  return null;
}

// Drive React Navigation's theme (header, tab bar, screen backgrounds) from the
// Otterly palette so the nav chrome follows the same light/dark toggle as content.
function ThemedNav() {
  const { scheme, colors } = useOtterlyTheme();

  const navTheme = useMemo(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.background,
        text: colors.text,
        border: colors.border,
      },
    };
  }, [scheme, colors]);

  return (
    <ThemeProvider value={navTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="room" options={{ title: 'Sit with me' }} />
      </Stack>
      {Platform.OS !== 'web' && <NotificationTapRouter />}
    </ThemeProvider>
  );
}
