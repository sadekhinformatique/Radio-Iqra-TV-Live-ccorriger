import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { detectDeviceLanguage } from '@/i18n/device';
import type { Language } from '@/i18n/translate';
import {
  createDefaultSettings,
  loadSettings,
  saveSettings,
  type AppSettings,
} from '@/storage/settings';

export interface SettingsContextValue {
  settings: AppSettings;
  /** Vrai une fois la lecture AsyncStorage terminée (succès ou échec). */
  hydrated: boolean;
  /** Vrai si la dernière lecture/écriture du stockage a échoué. */
  storageError: boolean;
  /** Fusionne un patch et persiste ; retourne `false` si l'écriture a échoué (état inchangé). */
  updateSettings: (patch: Partial<AppSettings>) => Promise<boolean>;
  clearStorageError: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: PropsWithChildren) {
  const [deviceLanguage] = useState<Language>(() => detectDeviceLanguage());
  const [settings, setSettings] = useState<AppSettings>(() => createDefaultSettings(deviceLanguage));
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const settingsRef = useRef<AppSettings>(settings);

  useEffect(() => {
    let cancelled = false;
    async function hydrate(): Promise<void> {
      try {
        const loaded = await loadSettings(deviceLanguage);
        if (cancelled) return;
        settingsRef.current = loaded;
        setSettings(loaded);
      } catch {
        if (!cancelled) setStorageError(true);
      } finally {
        if (!cancelled) setHydrated(true);
      }
    }
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [deviceLanguage]);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>): Promise<boolean> => {
    const next: AppSettings = { ...settingsRef.current, ...patch };
    try {
      await saveSettings(next);
    } catch {
      setStorageError(true);
      return false;
    }
    settingsRef.current = next;
    setSettings(next);
    setStorageError(false);
    return true;
  }, []);

  const clearStorageError = useCallback(() => setStorageError(false), []);

  const value = useMemo<SettingsContextValue>(
    () => ({ settings, hydrated, storageError, updateSettings, clearStorageError }),
    [settings, hydrated, storageError, updateSettings, clearStorageError],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext);
  if (value === null) {
    throw new Error('useSettings doit être utilisé dans <SettingsProvider>.');
  }
  return value;
}
