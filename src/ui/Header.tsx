import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon } from './Icon';
import { IconButton } from './IconButton';

export interface TabHeaderProps {
  /** Titre affiché si `brand` est faux. */
  title?: string;
  /** Affiche le mot-symbole RADIO IQRA BF avec la tuile radio (accueil). */
  brand?: boolean;
  trailing?: ReactNode;
  testID?: string;
}

/** En-tête des onglets : bandeau vert profond, zone de statut réelle incluse. */
export function TabHeader({ title, brand = false, trailing, testID }: TabHeaderProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  return (
    <View
      testID={testID}
      style={{
        backgroundColor: colors.vertProfond,
        paddingTop: insets.top,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(201, 164, 76, 0.35)',
      }}
    >
      <View
        style={{
          height: layout.headerHeight,
          paddingHorizontal: layout.pageMargin,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: spacing.sm,
        }}
      >
        {brand ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1 }}>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: radius.sm,
                backgroundColor: colors.vertNuit,
                borderWidth: 1,
                borderColor: 'rgba(201, 164, 76, 0.7)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="radio" size={18} color={colors.or} />
            </View>
            <AppText
              variant="titleLg"
              color={colors.blanc}
              numberOfLines={1}
              accessibilityRole="header"
              style={{ flexShrink: 1 }}
            >
              {t('app.name')}
            </AppText>
          </View>
        ) : (
          <AppText
            variant="titleLg"
            color={colors.blanc}
            numberOfLines={1}
            accessibilityRole="header"
            style={{ flexShrink: 1 }}
          >
            {title ?? ''}
          </AppText>
        )}
        {trailing ? <View style={{ flexDirection: 'row', alignItems: 'center' }}>{trailing}</View> : null}
      </View>
    </View>
  );
}

export interface DetailHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  trailing?: ReactNode;
  testID?: string;
}

/** En-tête des écrans poussés : retour (miroir RTL) + titre + sous-titre facultatif. */
export function DetailHeader({ title, subtitle, onBack, trailing, testID }: DetailHeaderProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  const handleBack = (): void => {
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <View
      testID={testID}
      style={{
        backgroundColor: colors.surface,
        paddingTop: insets.top,
        borderBottomWidth: 1,
        borderBottomColor: colors.outlineVariant,
      }}
    >
      <View
        style={{
          minHeight: layout.headerHeight,
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xs,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xs,
        }}
      >
        <IconButton
          icon="arrow_back"
          onPress={handleBack}
          accessibilityLabel={t('common.back')}
          color={colors.onSurface}
          testID={testID ? `${testID}-back` : undefined}
        />
        <View style={{ flex: 1, gap: 0 }}>
          <AppText variant="titleLg" color={colors.onSurface} numberOfLines={1} accessibilityRole="header">
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="bodySm" color={colors.onSurfaceVariant} numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {trailing ? <View style={{ flexDirection: 'row', alignItems: 'center' }}>{trailing}</View> : null}
      </View>
    </View>
  );
}
