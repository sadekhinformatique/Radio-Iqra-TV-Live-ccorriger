import type { PropsWithChildren } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

export interface CardProps extends PropsWithChildren {
  style?: StyleProp<ViewStyle>;
  /** Padding intérieur 16 px (défaut : vrai). */
  padded?: boolean;
  /** Si fourni, la carte devient un bouton pressable avec état pressé. */
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

/** Surface de contenu : fond `surfaceContainer`, bordure `outlineVariant`, rayon 16 px. */
export function Card({
  children,
  style,
  padded = true,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: CardProps) {
  const { colors } = useTheme();
  const base: ViewStyle = {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radius.lg,
    padding: padded ? spacing.lg : 0,
    overflow: 'hidden',
  };

  if (onPress) {
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        style={({ pressed }) => [base, pressed ? { opacity: 0.88 } : null, style]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View testID={testID} style={[base, style]}>
      {children}
    </View>
  );
}
