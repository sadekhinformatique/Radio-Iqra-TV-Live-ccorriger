import {
  Pressable,
  type AccessibilityState,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius } from '@/theme/tokens';

import { Icon, type IconName } from './Icon';

export interface IconButtonProps {
  icon: IconName;
  onPress: () => void;
  /** Libellé accessible obligatoire (le bouton n'a pas de texte visible). */
  accessibilityLabel: string;
  accessibilityHint?: string;
  accessibilityState?: AccessibilityState;
  size?: number;
  iconSize?: number;
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Bouton icône rond, cible minimale 48 × 48 px. */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  size = layout.touchMin,
  iconSize = 24,
  color,
  backgroundColor = 'transparent',
  borderColor,
  disabled = false,
  style,
  testID,
}: IconButtonProps) {
  const { colors } = useTheme();
  const dimension = Math.max(size, layout.touchMin);

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, ...accessibilityState }}
      style={({ pressed }) => [
        {
          width: dimension,
          height: dimension,
          borderRadius: radius.full,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor,
          borderWidth: borderColor ? 1 : 0,
          borderColor,
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Icon name={icon} size={iconSize} color={color ?? colors.onSurface} />
    </Pressable>
  );
}
