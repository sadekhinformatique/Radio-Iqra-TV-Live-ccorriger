import { Linking, Platform, View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';

/** Lien direct de l'APK Android servi par le site (redirection vers la release). */
export const MOBILE_APK_URL =
  'https://radio-iqra-bf-site.fly.dev/telechargements/radio-iqra-bf.apk/';
/** Page d'installation (APK Android et PWA iPhone). */
export const MOBILE_APP_DOWNLOAD_URL = 'https://radio-iqra-bf-site.fly.dev/telecharger/';

function isAppleMobile(): boolean {
  if (Platform.OS === 'ios') return true;
  if (Platform.OS !== 'web') return false;
  const navigatorLike = (globalThis as { navigator?: { userAgent?: string } }).navigator;
  return /iPad|iPhone|iPod/.test(navigatorLike?.userAgent ?? '');
}

export interface WebVersionNoticeProps {
  /** Message spécifique ; par défaut, le message générique de version web. */
  message?: string;
}

/**
 * Encart affiché dans la PWA quand une fonctionnalité nécessite l'application mobile.
 * Android : téléchargement direct de l'APK ; iPhone : instructions d'installation PWA.
 */
export function WebVersionNotice({ message }: WebVersionNoticeProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const apple = isAppleMobile();
  const target = apple ? `${MOBILE_APP_DOWNLOAD_URL}#installer-iphone` : MOBILE_APK_URL;

  return (
    <View
      style={{
        gap: spacing.sm,
        padding: spacing.md,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceContainer,
      }}
      testID="web-version-notice"
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Icon name="smartphone" size={22} color={colors.primary} />
        <AppText variant="titleMd" color={colors.onSurface} style={{ flex: 1 }}>
          {t('web.versionTitle')}
        </AppText>
      </View>
      <AppText variant="bodySm" color={colors.onSurfaceVariant}>
        {message ?? t('web.versionMessage')}
      </AppText>
      <Button
        label={apple ? t('web.installIphone') : t('web.downloadApk')}
        onPress={() => {
          void Linking.openURL(target).catch(() => undefined);
        }}
        variant="secondary"
        icon="download"
        fullWidth
        testID="web-download-app"
      />
    </View>
  );
}
