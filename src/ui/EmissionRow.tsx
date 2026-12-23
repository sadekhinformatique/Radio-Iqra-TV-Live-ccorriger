import { Pressable, View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon } from './Icon';
import { IconButton } from './IconButton';

export interface EmissionRowProps {
  title: string;
  artist?: string;
  isFavorite: boolean;
  isDownloaded: boolean;
  isCurrent: boolean;
  isPlaying: boolean;
  playDisabled?: boolean;
  onPress: () => void;
  onPlayPress: () => void;
  onFavoritePress: () => void;
  testID?: string;
}

/** Ligne d'émission partagée par le catalogue, la recherche et les favoris. */
export function EmissionRow({
  title,
  artist,
  isFavorite,
  isDownloaded,
  isCurrent,
  isPlaying,
  playDisabled = false,
  onPress,
  onPlayPress,
  onFavoritePress,
  testID,
}: EmissionRowProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const showPause = isCurrent && isPlaying;

  return (
    <View
      testID={testID}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        padding: spacing.sm,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        backgroundColor: colors.surfaceContainer,
      }}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={t('catalog.itemA11y', { title })}
        testID={testID ? `${testID}-open` : undefined}
        style={({ pressed }) => ({
          flex: 1,
          minHeight: layout.touchMin,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          opacity: pressed ? 0.75 : 1,
        })}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: radius.md,
            backgroundColor: colors.primaryContainer,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="graphic_eq" size={22} color={colors.onPrimaryContainer} />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <AppText variant="titleMd" color={colors.onSurface} numberOfLines={1}>
            {title}
          </AppText>
          {artist && artist.length > 0 ? (
            <AppText variant="bodySm" color={colors.onSurfaceVariant} numberOfLines={1}>
              {artist}
            </AppText>
          ) : null}
        </View>
        {isDownloaded ? (
          <View
            accessible
            accessibilityLabel={t('catalog.downloaded')}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
          >
            <Icon name="offline_pin" size={18} color={colors.secondary} />
          </View>
        ) : null}
      </Pressable>

      <IconButton
        icon={showPause ? 'pause' : 'play_arrow'}
        onPress={onPlayPress}
        accessibilityLabel={
          showPause ? t('catalog.pauseA11y', { title }) : t('catalog.playA11y', { title })
        }
        accessibilityState={{ disabled: playDisabled }}
        disabled={playDisabled}
        color={colors.primary}
        testID={testID ? `${testID}-play` : undefined}
      />
      <IconButton
        icon={isFavorite ? 'favorite' : 'favorite_border'}
        onPress={onFavoritePress}
        accessibilityLabel={
          isFavorite
            ? t('catalog.favoriteRemoveA11y', { title })
            : t('catalog.favoriteAddA11y', { title })
        }
        accessibilityState={{ selected: isFavorite }}
        color={isFavorite ? colors.secondary : colors.onSurfaceVariant}
        testID={testID ? `${testID}-favorite` : undefined}
      />
    </View>
  );
}
