import { router } from 'expo-router';
import { View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { usePrayer } from '@/prayer/PrayerProvider';
import { bearingTo, isAligned, compassRotation } from '@/qibla/geometry';
import { classifyCalibration, useCompassHeading } from '@/qibla/useCompassHeading';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import { AppText, Badge, Button, Card, Icon, Screen, StateView, TabHeader } from '@/ui';
import { activeStation } from '../../config/stations';

/** 13 — Qibla : cap vrai vers la Kaaba depuis la ville choisie, repli degrés si capteur absent. */
export default function QiblaScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { preferences } = usePrayer();
  const city = preferences.city;
  const compass = useCompassHeading(city !== null);
  const bearing = city
    ? bearingTo(city, {
        latitude: activeStation.qibla.kaabaLat,
        longitude: activeStation.qibla.kaabaLng,
      })
    : null;
  const roundedBearing = bearing === null ? null : Math.round(bearing);
  const heading = compass.heading;
  const aligned = heading !== null && bearing !== null && isAligned(heading, bearing);
  const accuracy = classifyCalibration(compass.accuracyLevel);

  return (
    <Screen header={<TabHeader title={t('qibla.title')} />} testID="screen-qibla">
      {city === null || bearing === null || roundedBearing === null ? (
        <StateView
          kind="info"
          icon="explore"
          title={t('qibla.locationNeededTitle')}
          message={t('qibla.locationNeeded')}
          actionLabel={t('qibla.chooseCity')}
          onAction={() => router.push('/priere/ville')}
        />
      ) : (
        <>
          <Card style={{ alignItems: 'center', gap: spacing.xs }} testID="qibla-bearing">
            <AppText variant="labelMd" color={colors.secondary}>
              {t('qibla.bearingLabel')}
            </AppText>
            <AppText variant="displayLg" color={colors.primary} align="center">
              {`${roundedBearing}°`}
            </AppText>
            <AppText variant="bodySm" color={colors.onSurfaceVariant} align="center">
              {t('qibla.degreesNorth')} · {t('qibla.cityUsed', { city: city.name })}
            </AppText>
          </Card>

          {compass.status === 'permission-denied' ? (
            <StateView
              kind="info"
              icon="wrong_location"
              title={t('qibla.permissionDeniedTitle')}
              message={t('qibla.permissionDenied')}
              actionLabel={t('qibla.chooseCity')}
              onAction={() => router.push('/priere/ville')}
            />
          ) : heading === null ? (
            <Card style={{ gap: spacing.sm }} testID="qibla-degrees-mode">
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <Icon name="explore" size={24} color={colors.secondary} />
                <AppText variant="titleMd" color={colors.onSurface} style={{ flex: 1 }}>
                  {t('qibla.degreesMode')}
                </AppText>
                <Badge label={t(`qibla.accuracy.${accuracy}`)} tone="neutral" />
              </View>
              <AppText variant="bodyMd" color={colors.onSurfaceVariant}>
                {t('qibla.degreesModeText', { bearing: roundedBearing })}
              </AppText>
              {compass.status === 'watching' ? (
                <AppText variant="bodySm" color={colors.secondary}>
                  {t('qibla.sensorUnavailable')}
                </AppText>
              ) : (
                <AppText variant="bodySm" color={colors.onSurfaceVariant}>
                  {t('qibla.sensorWaiting')}
                </AppText>
              )}
              <Button label={t('qibla.retry')} onPress={compass.retry} variant="outline" icon="refresh" />
            </Card>
          ) : (
            <Card style={{ alignItems: 'center', gap: spacing.md }} testID="qibla-compass">
              <View
                style={{
                  width: 220,
                  height: 220,
                  borderRadius: radius.full,
                  borderWidth: 1,
                  borderColor: colors.outlineVariant,
                  backgroundColor: colors.surfaceContainerLow,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <View
                  style={{
                    width: 3,
                    height: 170,
                    borderRadius: radius.full,
                    backgroundColor: colors.secondary,
                    transform: [{ rotate: `${compassRotation(heading, bearing)}deg` }],
                  }}
                />
              </View>
              <AppText variant="titleMd" color={colors.onSurface} align="center">
                {aligned ? t('qibla.aligned') : t('qibla.alignInstruction')}
              </AppText>
              <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', justifyContent: 'center' }}>
                <Badge label={t('qibla.headingA11y', { heading: Math.round(heading) })} tone="neutral" />
                <Badge label={t(`qibla.accuracy.${accuracy}`)} tone="gold" />
              </View>
            </Card>
          )}

          <View style={{ gap: spacing.sm }}>
            <Button
              label={t('qibla.chooseCity')}
              onPress={() => router.push('/priere/ville')}
              variant="outline"
              icon="place"
            />
            <Button
              label={t('qibla.calibrate')}
              onPress={() => router.push('/qibla/calibration')}
              variant="ghost"
              icon="compass_calibration"
              testID="qibla-calibrate"
            />
            <AppText variant="bodySm" color={colors.onSurfaceVariant} align="center">
              {t('qibla.trueNorthNote')}
            </AppText>
          </View>
        </>
      )}
    </Screen>
  );
}
