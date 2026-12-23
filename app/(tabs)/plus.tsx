import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Share, View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';
import { AppText, BrandMark, Card, Divider, ListItem, Screen, TabHeader } from '@/ui';

const APP_VERSION = Constants.expoConfig?.version ?? '0.1.0';

/** 15 — Plus : menu réel vers les écrans d'information, de réglages et de partage. */
export default function PlusScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [shareError, setShareError] = useState(false);

  const shareApp = async (): Promise<void> => {
    setShareError(false);
    try {
      await Share.share({ message: t('plus.shareMessage') });
    } catch {
      setShareError(true);
    }
  };

  return (
    <Screen header={<TabHeader title={t('plus.title')} />} testID="screen-plus">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <BrandMark size={64} />
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="headlineMd" color={colors.onSurface}>
            {t('app.name')}
          </AppText>
          <AppText variant="bodySm" color={colors.onSurfaceVariant}>
            {t('app.slogan')}
          </AppText>
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="labelMd" color={colors.secondary}>
          {t('plus.sectionInfo')}
        </AppText>
        <Card padded={false}>
          <ListItem
            icon="mail"
            title={t('plus.contact')}
            description={t('plus.contactDesc')}
            onPress={() => router.push('/plus/contact')}
            testID="plus-contact"
          />
          <Divider />
          <ListItem
            icon="info"
            title={t('plus.about')}
            description={t('plus.aboutDesc')}
            onPress={() => router.push('/plus/a-propos')}
            testID="plus-about"
          />
        </Card>
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="labelMd" color={colors.secondary}>
          {t('plus.sectionLearn')}
        </AppText>
        <Card padded={false}>
          <ListItem
            icon="menu_book"
            title={t('plus.learn')}
            description={t('plus.learnDesc')}
            onPress={() => router.push('/apprendre')}
            testID="plus-learn"
          />
        </Card>
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="labelMd" color={colors.secondary}>
          {t('plus.sectionSettings')}
        </AppText>
        <Card padded={false}>
          <ListItem
            icon="settings"
            title={t('plus.settings')}
            description={t('plus.settingsDesc')}
            onPress={() => router.push('/plus/parametres')}
            testID="plus-settings"
          />
          <Divider />
          <ListItem
            icon="language"
            title={t('plus.language')}
            description={t('plus.languageDesc')}
            onPress={() => router.push('/plus/langue')}
            testID="plus-language"
          />
          <Divider />
          <ListItem
            icon="privacy_tip"
            title={t('plus.privacy')}
            description={t('plus.privacyDesc')}
            onPress={() => router.push('/plus/confidentialite')}
            testID="plus-privacy"
          />
        </Card>
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="labelMd" color={colors.secondary}>
          {t('plus.sectionShare')}
        </AppText>
        <Card padded={false}>
          <ListItem
            icon="share"
            title={t('plus.shareApp')}
            description={t('plus.shareAppDesc')}
            onPress={() => {
              void shareApp();
            }}
            showChevron={false}
            testID="plus-share"
          />
        </Card>
        {shareError ? (
          <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
            {t('plus.shareError')}
          </AppText>
        ) : null}
      </View>

      <AppText variant="bodySm" color={colors.onSurfaceVariant} align="center">
        {t('plus.version', { version: APP_VERSION })}
      </AppText>
    </Screen>
  );
}
