import { router } from 'expo-router';
import { View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { classifyCalibration, useCompassHeading } from '@/qibla/useCompassHeading';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';
import { AppText, Badge, Button, Card, DetailHeader, Screen } from '@/ui';

/** 14 — Calibration de la boussole : niveau réel du capteur et consignes. */
export default function CalibrationScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const compass = useCompassHeading(true);
  const accuracy = classifyCalibration(compass.accuracyLevel);

  const close = (): void => {
    if (router.canGoBack()) router.back();
    else router.replace('/qibla');
  };

  return (
    <Screen header={<DetailHeader title={t('calibration.title')} />} testID="screen-calibration">
      <AppText variant="bodyMd" color={colors.onSurfaceVariant}>
        {t('calibration.intro')}
      </AppText>

      <Card style={{ gap: spacing.sm }} testID="calibration-card">
        {compass.status === 'permission-denied' ? (
          <AppText variant="bodyMd" color={colors.error}>
            {t('calibration.permissionNeeded')}
          </AppText>
        ) : compass.status === 'watching' && compass.heading !== null ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <AppText variant="titleMd" color={colors.onSurface} style={{ flex: 1 }}>
                {t('calibration.currentAccuracy', {
                  level: t(`qibla.accuracy.${accuracy}`),
                })}
              </AppText>
              <Badge label={t(`qibla.accuracy.${accuracy}`)} tone="gold" />
            </View>
            <AppText variant="bodyMd" color={colors.onSurfaceVariant}>
              {t('calibration.currentHeading', { heading: Math.round(compass.heading) })}
            </AppText>
          </>
        ) : compass.status === 'unavailable' || compass.status === 'error' ? (
          <AppText variant="bodyMd" color={colors.error}>
            {t('calibration.sensorUnavailable')}
          </AppText>
        ) : (
          <AppText variant="bodyMd" color={colors.onSurfaceVariant}>
            {t('calibration.waiting')}
          </AppText>
        )}
        <AppText variant="bodyMd" color={colors.onSurface}>
          {t('calibration.figure8')}
        </AppText>
      </Card>

      <View style={{ gap: spacing.xs }}>
        {[t('calibration.step1'), t('calibration.step2'), t('calibration.step3')].map((step, index) => (
          <View key={step} style={{ flexDirection: 'row', gap: spacing.sm }}>
            <AppText variant="labelMd" color={colors.secondary}>{index + 1}.</AppText>
            <AppText variant="bodyMd" color={colors.onSurface} style={{ flex: 1 }}>
              {step}
            </AppText>
          </View>
        ))}
      </View>

      <View style={{ gap: spacing.sm }}>
        <Button label={t('calibration.done')} onPress={close} icon="check" testID="calibration-done" />
        <Button label={t('calibration.backToQibla')} onPress={() => router.replace('/qibla')} variant="ghost" />
      </View>
    </Screen>
  );
}
