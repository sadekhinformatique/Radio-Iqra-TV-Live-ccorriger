import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useCatalog } from '@/api/CatalogProvider';
import { useI18n } from '@/i18n/I18nProvider';
import type { TranslationKey } from '@/i18n/translate';
import { useDownloads } from '@/library/DownloadsProvider';
import { useFavorites } from '@/library/FavoritesProvider';
import { usePrayer } from '@/prayer/PrayerProvider';
import type { ThemePreference } from '@/storage/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';
import {
  AppText,
  Card,
  DetailHeader,
  Divider,
  Icon,
  ListItem,
  Screen,
  SegmentedControl,
  type IconName,
  type SegmentOption,
} from '@/ui';
import { confirmAction } from '@/utils/confirm';
import { formatBytes, formatDateTime } from '@/utils/format';

const APP_VERSION = Constants.expoConfig?.version ?? '0.1.0';

interface Notice {
  tone: 'success' | 'error';
  key: TranslationKey;
}

function InfoRow({ icon, label, value }: { icon: IconName; label: string; value?: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        minHeight: 44,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
      }}
    >
      <Icon name={icon} size={18} color={colors.primary} />
      <AppText variant="bodyMd" color={colors.onSurface} style={{ flex: 1 }}>
        {label}
      </AppText>
      {value ? (
        <AppText
          variant="bodySm"
          color={colors.onSurfaceVariant}
          align="right"
          style={{ flexShrink: 1 }}
        >
          {value}
        </AppText>
      ) : null}
    </View>
  );
}

/** 18 — Paramètres : thème, raccourcis réels et gestion du stockage local. */
export default function SettingsScreen() {
  const { t, language } = useI18n();
  const { colors, preference, setPreference } = useTheme();
  const catalog = useCatalog();
  const favorites = useFavorites();
  const downloads = useDownloads();
  const prayer = usePrayer();
  const [notice, setNotice] = useState<Notice | null>(null);

  const themeOptions: readonly SegmentOption<ThemePreference>[] = [
    { value: 'system', label: t('settings.themeSystem'), icon: 'brightness_auto' },
    { value: 'light', label: t('settings.themeLight'), icon: 'light_mode' },
    { value: 'dark', label: t('settings.themeDark'), icon: 'dark_mode' },
  ];

  const downloadsCount = Object.keys(downloads.downloads).length;
  const favoritesCount = favorites.favoriteIds.length;
  const cacheDate =
    catalog.updatedAt === null
      ? t('settings.cachedCatalogNone')
      : t('settings.cachedCatalogAt', { date: formatDateTime(catalog.updatedAt) });

  const runAction = async (
    action: () => Promise<boolean>,
    successKey: TranslationKey,
  ): Promise<void> => {
    setNotice(null);
    const ok = await action();
    setNotice(ok ? { tone: 'success', key: successKey } : { tone: 'error', key: 'settings.storageError' });
  };

  const confirm = (
    titleKey: TranslationKey,
    messageKey: TranslationKey,
    onConfirm: () => Promise<void>,
    destructive = false,
  ): void => {
    confirmAction({
      title: t(titleKey),
      message: t(messageKey),
      confirmLabel: t('settings.confirmOk'),
      cancelLabel: t('common.cancel'),
      destructive,
      onConfirm: () => {
        void onConfirm();
      },
    });
  };

  const changeTheme = async (next: ThemePreference): Promise<void> => {
    if (next === preference) return;
    setNotice(null);
    const ok = await setPreference(next);
    if (!ok) setNotice({ tone: 'error', key: 'settings.storageError' });
  };

  return (
    <Screen header={<DetailHeader title={t('settings.title')} testID="settings-header" />} testID="screen-settings">
      <View style={{ gap: spacing.sm }}>
        <AppText variant="labelMd" color={colors.secondary}>
          {t('settings.appearance')}
        </AppText>
        <Card>
          <AppText variant="bodyMd" color={colors.onSurface}>
            {t('settings.theme')}
          </AppText>
          <SegmentedControl<ThemePreference>
            value={preference}
            onChange={(next) => {
              void changeTheme(next);
            }}
            options={themeOptions}
            accessibilityLabel={t('settings.theme')}
            testID="settings-theme"
          />
          <ListItem
            icon="brightness_auto"
            title={t('settings.resetAppearance')}
            onPress={() =>
              confirm(
                'settings.confirmResetTitle',
                'settings.confirmResetMessage',
                async () => {
                  setNotice(null);
                  const ok = await setPreference('system');
                  if (ok) setNotice({ tone: 'success', key: 'settings.appearanceReset' });
                  else setNotice({ tone: 'error', key: 'settings.storageError' });
                },
              )
            }
            disabled={preference === 'system'}
            showChevron={false}
            testID="settings-reset-appearance"
          />
        </Card>
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="labelMd" color={colors.secondary}>
          {t('settings.content')}
        </AppText>
        <Card padded={false}>
          <ListItem
            icon="language"
            title={t('settings.language')}
            description={t('settings.languageHint')}
            trailing={
              <AppText variant="bodySm" color={colors.onSurfaceVariant}>
                {language === 'fr' ? t('language.french') : t('language.arabic')}
              </AppText>
            }
            onPress={() => router.push('/plus/langue')}
            testID="settings-language"
          />
          <Divider />
          <ListItem
            icon="notifications"
            title={t('settings.alerts')}
            trailing={
              <AppText variant="bodySm" color={colors.onSurfaceVariant}>
                {prayer.preferences.alertsEnabled
                  ? t('settings.alertsValueOn')
                  : t('settings.alertsValueOff')}
              </AppText>
            }
            onPress={() => router.push('/priere/alertes')}
            testID="settings-alerts"
          />
          <Divider />
          <ListItem
            icon="mosque"
            title={t('settings.city')}
            trailing={
              prayer.preferences.city ? (
                <AppText variant="bodySm" color={colors.onSurfaceVariant} numberOfLines={1}>
                  {prayer.preferences.city.name}
                </AppText>
              ) : undefined
            }
            onPress={() => router.push('/priere/ville')}
            testID="settings-city"
          />
        </Card>
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="labelMd" color={colors.secondary}>
          {t('settings.storage')}
        </AppText>
        <Card padded={false}>
          <InfoRow
            icon="favorite_border"
            label={t('settings.favoritesCount', { count: favoritesCount })}
          />
          <Divider />
          <InfoRow
            icon="download_for_offline"
            label={t('settings.downloadsCount', { count: downloadsCount })}
          />
          <Divider />
          <InfoRow
            icon="storage"
            label={t('settings.storageUsed', { size: formatBytes(downloads.totalSize) })}
          />
          <Divider />
          <InfoRow
            icon="cloud"
            label={t('settings.cachedCatalog', { status: cacheDate })}
          />
          <Divider />
          <ListItem
            icon="cleaning_services"
            title={t('settings.clearCache')}
            onPress={() =>
              confirm(
                'settings.confirmClearCacheTitle',
                'settings.confirmClearCacheMessage',
                () => runAction(catalog.clearCache, 'settings.cacheCleared'),
              )
            }
            disabled={catalog.updatedAt === null}
            showChevron={false}
            testID="settings-clear-cache"
          />
          <Divider />
          <ListItem
            icon="favorite_border"
            title={t('settings.clearFavorites')}
            onPress={() =>
              confirm(
                'settings.confirmClearFavoritesTitle',
                'settings.confirmClearFavoritesMessage',
                () => runAction(favorites.clearFavorites, 'settings.favoritesCleared'),
                true,
              )
            }
            disabled={favoritesCount === 0}
            showChevron={false}
            testID="settings-clear-favorites"
          />
          <Divider />
          <ListItem
            icon="delete_forever"
            iconColor={colors.error}
            title={t('settings.deleteDownloads')}
            onPress={() =>
              confirm(
                'settings.confirmDeleteDownloadsTitle',
                'settings.confirmDeleteDownloadsMessage',
                () => runAction(downloads.removeAll, 'settings.downloadsCleared'),
                true,
              )
            }
            disabled={downloadsCount === 0 || downloads.active !== null}
            showChevron={false}
            testID="settings-delete-downloads"
          />
        </Card>
        {notice ? (
          <AppText
            variant="bodySm"
            color={notice.tone === 'error' ? colors.error : colors.success}
            accessibilityRole={notice.tone === 'error' ? 'alert' : undefined}
            testID="settings-notice"
          >
            {t(notice.key)}
          </AppText>
        ) : null}
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="labelMd" color={colors.secondary}>
          {t('settings.legal')}
        </AppText>
        <Card padded={false}>
          <ListItem
            icon="privacy_tip"
            title={t('settings.privacy')}
            onPress={() => router.push('/plus/confidentialite')}
            testID="settings-privacy"
          />
          <Divider />
          <ListItem
            icon="info"
            title={t('settings.about')}
            onPress={() => router.push('/plus/a-propos')}
            testID="settings-about"
          />
        </Card>
      </View>

      <AppText variant="bodySm" color={colors.onSurfaceVariant} align="center">
        {t('settings.version', { version: APP_VERSION })}
      </AppText>
    </Screen>
  );
}
