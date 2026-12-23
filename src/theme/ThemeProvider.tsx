import * as SystemUI from 'expo-system-ui';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'react-native';

import { useSettings } from '@/settings/SettingsProvider';
import type { ThemePreference } from '@/storage/settings';

import {
  getColors,
  getTypography,
  type ColorScheme,
  type ThemeColors,
  type Typography,
} from './tokens';

export interface ThemeContextValue {
  /** Préférence enregistrée : Système, Clair ou Sombre. */
  preference: ThemePreference;
  /** Thème effectivement appliqué après résolution du mode Système. */
  scheme: ColorScheme;
  colors: ThemeColors;
  typography: Typography;
  /** Persiste la préférence ; `false` si le stockage a échoué. */
  setPreference: (preference: ThemePreference) => Promise<boolean>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const { settings, updateSettings } = useSettings();
  const systemScheme = useColorScheme();
  const preference = settings.themePreference;

  const scheme: ColorScheme =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;

  const colors = useMemo<ThemeColors>(() => getColors(scheme), [scheme]);
  const typography = useMemo<Typography>(() => getTypography(settings.language), [settings.language]);

  const setPreference = useCallback(
    (next: ThemePreference): Promise<boolean> => updateSettings({ themePreference: next }),
    [updateSettings],
  );

  useEffect(() => {
    // Synchronise le fond de la fenêtre native avec la surface du thème (pas de flash).
    SystemUI.setBackgroundColorAsync(colors.surface).catch(() => {
      // Certaines plateformes (web) n'exposent pas cette API : sans conséquence visuelle.
    });
  }, [colors.surface]);

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, scheme, colors, typography, setPreference }),
    [preference, scheme, colors, typography, setPreference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (value === null) {
    throw new Error('useTheme doit être utilisé dans <ThemeProvider>.');
  }
  return value;
}
