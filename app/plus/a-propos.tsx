import Constants from 'expo-constants';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { useStation } from '@/api/StationProvider';
import { activeStation } from '../../config/stations';
import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';
import { AppText, Card, DetailHeader, ListItem, Screen } from '@/ui';
import { cleanMultilineText } from '@/utils/format';

const APP_VERSION = Constants.expoConfig?.version ?? '0.1.0';

/**
 * 17 — À propos : présentation réellement fournie par l'API de la station,
 * informations sur l'application, sources et licences. Aucun texte éditorial inventé.
 */
export default function AboutScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { nowPlaying, nowPlayingStatus } = useStation();
  const [linkError, setLinkError] = useState(false);

  const description = cleanMultilineText(nowPlaying?.station.description ?? '');
  const descriptionUnavailable =
    description.length === 0 && (nowPlayingStatus === 'offline' || nowPlayingStatus === 'error');
  const websiteUrl = activeStation.websiteUrl;

  const openWebsite = async (): Promise<void> => {
    if (websiteUrl === null) return;
    setLinkError(false);
    try {
      await Linking.openURL(websiteUrl);
    } catch {
      setLinkError(true);
    }
  };

  return (
    <Screen header={<DetailHeader title={t('about.title')} testID="about-header" />} testID="screen-about">
      <View style={{ gap: 2 }}>
        <AppText variant="headlineMd" color={colors.onSurface}>
          {activeStation.name}
        </AppText>
        <AppText variant="bodySm" color={colors.onSurfaceVariant}>
          {t('app.slogan')}
        </AppText>
      </View>

      {description.length > 0 ? (
        <View style={{ gap: spacing.sm }} testID="about-description">
          <AppText variant="titleMd" color={colors.onSurface}>
            {t('about.descriptionHeading')}
          </AppText>
          <Card>
            <AppText variant="bodyMd" color={colors.onSurface}>
              {description}
            </AppText>
            <AppText
              variant="bodySm"
              color={colors.onSurfaceVariant}
              style={{ marginTop: spacing.sm }}
            >
              {t('about.descriptionSource')}
            </AppText>
          </Card>
        </View>
      ) : descriptionUnavailable ? (
        <AppText variant="bodyMd" color={colors.onSurfaceVariant}>
          {t('about.descriptionUnavailable')}
        </AppText>
      ) : null}

      {websiteUrl !== null ? (
        <Card padded={false}>
          <ListItem
            icon="public"
            title={t('about.website')}
            description={websiteUrl}
            onPress={() => {
              void openWebsite();
            }}
            testID="about-website"
          />
        </Card>
      ) : null}
      {linkError ? (
        <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
          {t('contact.actionFailed')}
        </AppText>
      ) : null}

      <View style={{ gap: spacing.sm }}>
        <AppText variant="titleMd" color={colors.onSurface}>
          {t('about.appHeading')}
        </AppText>
        <Card>
          <AppText variant="bodyMd" color={colors.onSurface}>
            {t('about.appDescription')}
          </AppText>
          <AppText
            variant="bodySm"
            color={colors.onSurfaceVariant}
            style={{ marginTop: spacing.sm }}
          >
            {t('about.version', { version: APP_VERSION })}
          </AppText>
        </Card>
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="titleMd" color={colors.onSurface}>
          {t('about.creditsHeading')}
        </AppText>
        <Card>
          <AppText variant="bodyMd" color={colors.onSurface}>
            {t('about.creditsBody')}
          </AppText>
          <AppText
            variant="bodySm"
            color={colors.onSurfaceVariant}
            style={{ marginTop: spacing.sm }}
          >
            {t('about.prayerNote')}
          </AppText>
        </Card>
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="titleMd" color={colors.onSurface}>
          {t('about.dataHeading')}
        </AppText>
        <Card>
          <AppText variant="bodyMd" color={colors.onSurfaceVariant}>
            {t('about.dataBody')}
          </AppText>
        </Card>
      </View>
    </Screen>
  );
}
