import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import * as Location from 'expo-location';

import { useI18n } from '@/i18n/I18nProvider';
import { BF_CITIES } from '@/prayer/bf-cities';
import { PRAYER_MADHAB_NAMES, PRAYER_METHOD_NAMES } from '../../config/stations/types';
import { usePrayer } from '@/prayer/PrayerProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';
import { AppText, Button, DetailHeader, Icon, Screen, TextField } from '@/ui';
import { matchesSearch } from '@/utils/search';

const MAX_RESULTS = 30;

/** 11 — Ville et calcul : villes GeoNames hors ligne, position ponctuelle, méthode et madhab. */
export default function CityScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { preferences, setCity, setMethod, setMadhab } = usePrayer();
  const [query, setQuery] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const filtered = BF_CITIES.filter((city) => matchesSearch([city.name], query));
  const visible = filtered.slice(0, MAX_RESULTS);

  const locateUser = async (): Promise<void> => {
    setLocating(true);
    setLocationError(null);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setLocationError(t('city.permissionDenied'));
        return;
      }
      const position = await Location.getCurrentPositionAsync({});
      const saved = await setCity({
        id: `position-${position.coords.latitude.toFixed(4)}-${position.coords.longitude.toFixed(4)}`,
        name: t('city.positionLabel'),
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      if (saved) router.back();
    } catch {
      setLocationError(t('city.locationUnavailable'));
    } finally {
      setLocating(false);
    }
  };

  return (
    <Screen header={<DetailHeader title={t('city.title')} />} testID="screen-city">
      <View style={{ gap: spacing.sm }}>
        <TextField
          label={t('city.searchPlaceholder')}
          value={query}
          onChangeText={setQuery}
          icon="search"
          placeholder={t('city.searchPlaceholder')}
          testID="city-search"
        />
        <Button
          label={locating ? t('city.locating') : t('city.myPosition')}
          onPress={() => {
            void locateUser();
          }}
          variant="outline"
          icon="my_location"
          loading={locating}
          testID="city-my-position"
        />
        {locationError ? (
          <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
            {locationError}
          </AppText>
        ) : null}
        <AppText variant="bodySm" color={colors.onSurfaceVariant}>
          {t('city.hint', { count: BF_CITIES.length })}
        </AppText>
      </View>

      <View style={{ gap: spacing.xs }} testID="city-list">
        {visible.map((city) => {
          const selected = preferences.city?.id === city.id;
          return (
            <Pressable
              key={city.id}
              onPress={() => {
                void setCity(city).then((saved) => {
                  if (saved) router.back();
                });
              }}
              accessibilityRole="button"
              accessibilityLabel={selected ? t('city.selectedA11y', { city: city.name }) : t('city.selectA11y', { city: city.name })}
              accessibilityState={{ selected }}
              style={({ pressed }) => ({
                minHeight: layout.touchMin,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                paddingHorizontal: spacing.md,
                borderRadius: radius.md,
                backgroundColor: selected
                  ? colors.secondaryContainer
                  : pressed
                    ? colors.surfaceContainerHigh
                    : colors.surfaceContainer,
                borderWidth: 1,
                borderColor: selected ? colors.secondary : colors.outlineVariant,
              })}
              testID={`city-${city.id}`}
            >
              <Icon name="place" size={20} color={selected ? colors.onSecondaryContainer : colors.primary} />
              <AppText variant="bodyMd" color={selected ? colors.onSecondaryContainer : colors.onSurface} style={{ flex: 1 }}>
                {city.name}
              </AppText>
              {selected ? <Icon name="check_circle" size={20} color={colors.onSecondaryContainer} /> : null}
            </Pressable>
          );
        })}
        {visible.length === 0 ? (
          <AppText variant="bodyMd" color={colors.onSurfaceVariant}>
            {t('city.noResult', { query })}
          </AppText>
        ) : null}
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="titleMd" color={colors.onSurface}>
          {t('city.methodSection')}
        </AppText>
        {PRAYER_METHOD_NAMES.map((method) => {
          const selected = preferences.method === method;
          return (
            <Pressable
              key={method}
              onPress={() => {
                void setMethod(method);
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={t(`prayer.methods.${method}`)}
              style={{ minHeight: layout.touchMin, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}
            >
              <Icon
                name={selected ? 'radio_button_checked' : 'radio_button_unchecked'}
                size={20}
                color={selected ? colors.primary : colors.outline}
              />
              <AppText variant="bodyMd" color={colors.onSurface}>
                {t(`prayer.methods.${method}`)}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="titleMd" color={colors.onSurface}>
          {t('city.madhabSection')}
        </AppText>
        {PRAYER_MADHAB_NAMES.map((madhab) => {
          const selected = preferences.madhab === madhab;
          return (
            <Pressable
              key={madhab}
              onPress={() => {
                void setMadhab(madhab);
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={t(`prayer.madhabs.${madhab}`)}
              style={{ minHeight: layout.touchMin, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}
            >
              <Icon
                name={selected ? 'radio_button_checked' : 'radio_button_unchecked'}
                size={20}
                color={selected ? colors.primary : colors.outline}
              />
              <AppText variant="bodyMd" color={colors.onSurface}>
                {t(`prayer.madhabs.${madhab}`)}
              </AppText>
            </Pressable>
          );
        })}
        <AppText variant="bodySm" color={colors.secondary}>
          {t('city.provisional')}
        </AppText>
        <AppText variant="bodySm" color={colors.onSurfaceVariant}>
          {t('city.geonames')}
        </AppText>
      </View>
    </Screen>
  );
}
