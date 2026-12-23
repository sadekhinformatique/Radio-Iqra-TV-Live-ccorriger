import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { usePrayer } from '@/prayer/PrayerProvider';
import {
  nextPrayer,
  PRAYER_NAMES,
  remainingParts,
  type PrayerName,
} from '@/prayer/prayerTimes';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import { AppText, Badge, Button, Card, Icon, Screen, StateView, TabHeader } from '@/ui';
import { formatClock, formatDate } from '@/utils/format';

/** 10 — Prière : horaires du jour calculés localement pour la ville choisie. */
export default function PriereScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { preferences, todayTimes, calculationError } = usePrayer();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const next = todayTimes ? nextPrayer(todayTimes, now) : null;
  const parts = next ? remainingParts(next.at, now) : null;
  const remaining = parts
    ? parts.hours > 0
      ? `${parts.hours} h ${parts.minutes} min`
      : `${parts.minutes} min`
    : '';

  return (
    <Screen header={<TabHeader title={t('prayer.title')} />} testID="screen-priere">
      {preferences.city === null ? (
        <StateView
          kind="info"
          icon="mosque"
          title={t('prayer.noCityTitle')}
          message={t('prayer.noCityMessage')}
          actionLabel={t('prayer.chooseCityCta')}
          onAction={() => router.push('/priere/ville')}
          testID="prayer-no-city"
        />
      ) : calculationError || todayTimes === null ? (
        <StateView
          kind="error"
          title={t('prayer.calculationError')}
          actionLabel={t('city.title')}
          onAction={() => router.push('/priere/ville')}
        />
      ) : (
        <>
          <View style={{ gap: spacing.xs }}>
            <AppText variant="headlineMd" color={colors.primary}>
              {t('prayer.today', { date: formatDate(now) })}
            </AppText>
            <AppText variant="bodySm" color={colors.onSurfaceVariant}>
              {t('prayer.calculatedFor', { city: preferences.city.name })}
            </AppText>
          </View>

          <Card style={{ gap: spacing.xs }} testID="prayer-times">
            {PRAYER_NAMES.map((name: PrayerName) => {
              const isNext = next?.name === name;
              return (
                <View
                  key={name}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing.md,
                    minHeight: 48,
                    paddingHorizontal: spacing.sm,
                    borderRadius: radius.sm,
                    backgroundColor: isNext ? colors.secondaryContainer : 'transparent',
                  }}
                >
                  <Icon
                    name={name === 'sunrise' ? 'nights_stay' : name === 'fajr' || name === 'maghrib' ? 'wb_twilight' : 'alarm'}
                    size={22}
                    color={isNext ? colors.onSecondaryContainer : colors.primary}
                  />
                  <AppText variant="titleMd" color={colors.onSurface} style={{ flex: 1 }}>
                    {t(`prayer.${name}`)}
                  </AppText>
                  {isNext ? <Badge label={t('prayer.nextBadge')} tone="gold" /> : null}
                  <AppText variant="titleMd" color={isNext ? colors.onSecondaryContainer : colors.onSurface}>
                    {formatClock(todayTimes[name])}
                  </AppText>
                </View>
              );
            })}
          </Card>

          <Card style={{ gap: spacing.xs }}>
            <AppText variant="labelSm" color={colors.secondary} style={{ textTransform: 'uppercase' }}>
              {t('prayer.nextPrayer')}
            </AppText>
            <AppText variant="titleLg" color={colors.onSurface}>
              {next ? `${t(`prayer.${next.name}`)} · ${t('prayer.nextIn', { time: remaining })}` : t('prayer.noNext')}
            </AppText>
            <AppText variant="bodySm" color={colors.onSurfaceVariant}>
              {t('prayer.cityLabel')} : {preferences.city.name} · {t('prayer.methodLabel')} :{' '}
              {t(`prayer.methods.${preferences.method}`)} · {t('prayer.madhabLabel')} :{' '}
              {t(`prayer.madhabs.${preferences.madhab}`)}
            </AppText>
            <AppText variant="bodySm" color={colors.secondary}>
              {t('prayer.provisionalNotice')}
            </AppText>
          </Card>

          <View style={{ gap: spacing.sm }}>
            <Button
              label={t('prayer.changeCity')}
              onPress={() => router.push('/priere/ville')}
              variant="outline"
              icon="place"
              testID="prayer-change-city"
            />
            <Button
              label={t('prayer.alertsLink')}
              onPress={() => router.push('/priere/alertes')}
              variant="ghost"
              icon="notifications"
              testID="prayer-alerts-link"
            />
            <AppText variant="bodySm" color={colors.onSurfaceVariant} align="center">
              {preferences.alertsEnabled
                ? t('prayer.alertsSummaryOn', { count: preferences.alertPrayers.length })
                : t('prayer.alertsSummaryOff')}
            </AppText>
          </View>
        </>
      )}
    </Screen>
  );
}
