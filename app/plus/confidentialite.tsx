import { useState } from 'react';
import { Linking, View } from 'react-native';

import { activeStation } from '../../config/stations';
import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';
import { AppText, Button, Card, DetailHeader, Screen, StateView } from '@/ui';

/**
 * 20 — Confidentialité : la politique officielle n'est pas fournie (B-08).
 * L'écran décrit factuellement le traitement local des données, sans texte juridique inventé.
 */
export default function PrivacyScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [linkError, setLinkError] = useState(false);
  const policyUrl = activeStation.privacyPolicyUrl;

  const openPolicy = async (): Promise<void> => {
    if (policyUrl === null) return;
    setLinkError(false);
    try {
      await Linking.openURL(policyUrl);
    } catch {
      setLinkError(true);
    }
  };

  const sections: readonly { title: string; body: string }[] = [
    { title: t('privacy.localTitle'), body: t('privacy.localBody') },
    { title: t('privacy.networkTitle'), body: t('privacy.networkBody') },
    { title: t('privacy.permissionsTitle'), body: t('privacy.permissionsBody') },
  ];

  return (
    <Screen header={<DetailHeader title={t('privacy.title')} testID="privacy-header" />} testID="screen-privacy">
      {policyUrl === null ? (
        <StateView
          kind="empty"
          icon="policy"
          title={t('privacy.emptyTitle')}
          message={t('privacy.emptyMessage')}
          testID="privacy-empty"
        />
      ) : (
        <Button
          label={t('privacy.openPolicy')}
          onPress={() => {
            void openPolicy();
          }}
          variant="outline"
          icon="open_in_new"
          fullWidth
          testID="privacy-open-policy"
        />
      )}

      {linkError ? (
        <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
          {t('privacy.openError')}
        </AppText>
      ) : null}

      {sections.map((section) => (
        <View key={section.title} style={{ gap: spacing.sm }}>
          <AppText variant="titleMd" color={colors.onSurface}>
            {section.title}
          </AppText>
          <Card>
            <AppText variant="bodyMd" color={colors.onSurfaceVariant}>
              {section.body}
            </AppText>
          </Card>
        </View>
      ))}
    </Screen>
  );
}
