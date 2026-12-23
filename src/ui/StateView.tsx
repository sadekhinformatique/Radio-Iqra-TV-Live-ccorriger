import { ActivityIndicator, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

export type StateKind = 'loading' | 'empty' | 'error' | 'offline' | 'info';

export interface StateViewProps {
  kind: StateKind;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  /** Icône personnalisée pour les états non-loading. */
  icon?: IconName;
  compact?: boolean;
  testID?: string;
}

const DEFAULT_ICONS: Record<Exclude<StateKind, 'loading'>, IconName> = {
  empty: 'info',
  error: 'error_outline',
  offline: 'wifi_off',
  info: 'info',
};

/**
 * États pleine page homogènes : chargement, vide, erreur, hors ligne, information.
 * Toujours un titre (et une action réelle si fournie) : jamais de faux état.
 */
export function StateView({
  kind,
  title,
  message,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  icon,
  compact = false,
  testID,
}: StateViewProps) {
  const { colors } = useTheme();
  const isLoading = kind === 'loading';

  const tone =
    kind === 'error'
      ? { background: colors.errorContainer, foreground: colors.onErrorContainer }
      : { background: colors.surfaceContainerHigh, foreground: colors.primary };

  return (
    <View
      testID={testID}
      accessibilityLiveRegion="polite"
      accessibilityRole={kind === 'error' ? 'alert' : undefined}
      style={{
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: compact ? spacing.xl : spacing.section,
        paddingHorizontal: spacing.sm,
        gap: spacing.md,
      }}
    >
      {isLoading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: radius.full,
            backgroundColor: tone.background,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: spacing.xs,
          }}
        >
          <Icon name={icon ?? DEFAULT_ICONS[kind]} size={30} color={tone.foreground} />
        </View>
      )}

      <AppText
        variant={isLoading ? 'bodyMd' : 'titleLg'}
        color={isLoading ? colors.onSurfaceVariant : colors.onSurface}
        align="center"
        accessibilityRole="header"
      >
        {title}
      </AppText>

      {message ? (
        <AppText variant="bodyMd" color={colors.onSurfaceVariant} align="center">
          {message}
        </AppText>
      ) : null}

      {actionLabel && onAction ? (
        <View style={{ marginTop: spacing.sm, alignItems: 'center', gap: spacing.sm }}>
          <Button
            label={actionLabel}
            onPress={onAction}
            variant="primary"
            icon={kind === 'error' || kind === 'offline' ? 'refresh' : undefined}
          />
          {secondaryActionLabel && onSecondaryAction ? (
            <Button label={secondaryActionLabel} onPress={onSecondaryAction} variant="ghost" />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
