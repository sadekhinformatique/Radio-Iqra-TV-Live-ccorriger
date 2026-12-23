import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { I18nProvider, useI18n } from '@/i18n/I18nProvider';
import { CatalogProvider } from '@/api/CatalogProvider';
import { StationProvider } from '@/api/StationProvider';
import { AudioProvider } from '@/audio/AudioProvider';
import { LearningProvider } from '@/learning/LearningProvider';
import { DownloadsProvider } from '@/library/DownloadsProvider';
import { FavoritesProvider } from '@/library/FavoritesProvider';
import { PrayerProvider } from '@/prayer/PrayerProvider';
import { SettingsProvider, useSettings } from '@/settings/SettingsProvider';
import { fontAssets } from '@/theme/fonts';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';
import { useReduceMotion } from '@/ui';

// Le splash natif reste visible tant que les polices et les réglages ne sont pas prêts.
SplashScreen.preventAutoHideAsync().catch(() => {
  // Déjà masqué ou indisponible (tests/web) : sans conséquence.
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const fontsReady = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (fontError !== null) {
      console.warn('Chargement des polices impossible :', fontError.message);
    }
  }, [fontError]);

  // Sur le web, les polices se chargent en arrière-plan : ne jamais laisser un écran
  // blanc pendant le téléchargement (repli système puis remplacement automatique).
  // Sur natif, le splash reste affiché jusqu'à ce que les polices soient prêtes.
  if (!fontsReady && Platform.OS !== 'web') {
    return null;
  }

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <I18nProvider>
          <ThemeProvider>
            <StationProvider>
              <AudioProvider>
                <CatalogProvider>
                  <FavoritesProvider>
                    <DownloadsProvider>
                      <PrayerProvider>
                        <LearningProvider>
                          <AppShell />
                        </LearningProvider>
                      </PrayerProvider>
                    </DownloadsProvider>
                  </FavoritesProvider>
                </CatalogProvider>
              </AudioProvider>
            </StationProvider>
          </ThemeProvider>
        </I18nProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

function AppShell() {
  const { hydrated } = useSettings();
  const { isRTL } = useI18n();
  const { colors, scheme } = useTheme();
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    if (hydrated) {
      SplashScreen.hideAsync().catch(() => {
        // Splash déjà masqué : sans conséquence.
      });
    }
  }, [hydrated]);

  if (!hydrated) {
    return <View style={{ flex: 1, backgroundColor: colors.vertProfond }} />;
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        direction: isRTL ? 'rtl' : 'ltr',
      }}
    >
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.surface },
          animation: reduceMotion ? 'none' : 'fade',
        }}
      >
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="bienvenue" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen
          name="player"
          options={{
            presentation: 'modal',
            animation: reduceMotion ? 'none' : 'slide_from_bottom',
          }}
        />
      </Stack>
    </View>
  );
}
