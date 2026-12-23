import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';

export type StatusPillTone = 'live' | 'standby' | 'error' | 'gold';

export interface StatusPillProps {
  label: string;
  tone?: StatusPillTone;
  /** Version réduite pour le mini-lecteur (hauteur 64 px). */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Pastille de statut pour fonds sombres (lecteur, mini-lecteur, carte direct).
 * Le statut est toujours porté par le texte, jamais par la couleur seule.
 */
export function StatusPill({ label, tone = 'standby', compact = false, style, testID }: StatusPillProps) {
  const { colors } = useTheme();

  const palette: Record<StatusPillTone, { background: string; foreground: string; border: string; dot: string | null }> = {
    live: { background: colors.live, foreground: colors.onLive, border: colors.live, dot: colors.onLive },
    standby: {
      background: colors.vertNuit,
      foreground: colors.blancCasse,
      border: 'rgba(201, 164, 76, 0.4)',
      dot: colors.or,
    },
    error: {
      background: colors.errorContainer,
      foreground: colors.onErrorContainer,
      border: colors.errorContainer,
      dot: null,
    },
    gold: {
      background: colors.secondaryContainer,
      foreground: colors.onSecondaryContainer,
      border: colors.secondaryContainer,
      dot: null,
    },
  };
  const { background, foreground, border, dot } = palette[tone];

  return (
    <View
      testID={testID}
      style={[
        {
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xs,
          paddingHorizontal: compact ? spacing.sm : spacing.md,
          paddingVertical: compact ? 2 : spacing.xs,
          borderRadius: radius.full,
          backgroundColor: background,
          borderWidth: 1,
          borderColor: border,
        },
        style,
      ]}
    >
      {dot ? (
        <View
          style={{ width: 6, height: 6, borderRadius: radius.full, backgroundColor: dot }}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      ) : null}
      <AppText
        variant="labelSm"
        color={foreground}
        style={{ textTransform: 'uppercase' }}
        numberOfLines={1}
      >
        {label}
      </AppText>
    </View>
  );
}
