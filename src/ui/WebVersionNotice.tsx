import { Linking, View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';

/** Page du site qui propose l'APK Android et l'installation PWA iPhone. */
export const MOBILE_APP_DOWNLOAD_URL = 'https://radio-iqra-bf-site.fly.dev/telecharger/';

export interface WebVersionNoticeProps {
  /** Message spécifique ; par défaut, le message générique de version web. */
  message?: string;
}

/**
 * Encart affiché dans la PWA quand une fonctionnalité nécessite l'application mobile.
 * Le bouton pointe vers la page de téléchargement du site (jamais un APK obsolète en dur).
 */
export function WebVersionNotice({ message }: WebVersionNoticeProps) {
  const { t } = useI18n();
  const { colors } = useTheme();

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
        label={t('web.downloadApp')}
        onPress={() => {
          void Linking.openURL(MOBILE_APP_DOWNLOAD_URL).catch(() => undefined);
        }}
        variant="secondary"
        icon="download"
        fullWidth
        testID="web-download-app"
      />
    </View>
  );
}
