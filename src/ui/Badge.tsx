import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type BadgeTone = 'live' | 'gold' | 'neutral' | 'error';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Pastille de statut (texte + éventuelle icône, jamais la couleur seule). */
export function Badge({ label, tone = 'neutral', icon, style, testID }: BadgeProps) {
  const { colors } = useTheme();

  const palette: Record<BadgeTone, { background: string; foreground: string }> = {
    live: { background: colors.live, foreground: colors.onLive },
    gold: { background: colors.secondaryContainer, foreground: colors.onSecondaryContainer },
    neutral: { background: colors.surfaceContainerHigh, foreground: colors.onSurfaceVariant },
    error: { background: colors.errorContainer, foreground: colors.onErrorContainer },
  };
  const { background, foreground } = palette[tone];

  return (
    <View
      testID={testID}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: spacing.xs,
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xs,
          borderRadius: radius.full,
          backgroundColor: background,
        },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={14} color={foreground} /> : null}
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
