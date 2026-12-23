import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconPosition?: 'start' | 'end';
  disabled?: boolean;
  loading?: boolean;
  /** Libellé affiché pendant le chargement (par défaut : `label`). */
  loadingLabel?: string;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Bouton principal du design system : cible ≥ 48 px, état pressé, chargement et désactivation accessibles. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'start',
  disabled = false,
  loading = false,
  loadingLabel,
  fullWidth = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: ButtonProps) {
  const { colors } = useTheme();

  const palettes: Record<ButtonVariant, { background: string; foreground: string; border: string }> = {
    primary: { background: colors.primary, foreground: colors.onPrimary, border: colors.primary },
    secondary: {
      background: colors.secondaryContainer,
      foreground: colors.onSecondaryContainer,
      border: colors.secondaryContainer,
    },
    outline: { background: 'transparent', foreground: colors.onSurface, border: colors.outline },
    ghost: { background: 'transparent', foreground: colors.primary, border: 'transparent' },
    danger: { background: colors.error, foreground: colors.onError, border: colors.error },
  };
  const { background, foreground, border } = palettes[variant];
  const isDisabled = disabled || loading;
  const text = loading ? (loadingLabel ?? label) : label;
  const textVariant = size === 'lg' ? 'titleMd' : 'labelLg';
  const iconSize = size === 'lg' ? 22 : 20;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        {
          minHeight: size === 'lg' ? 56 : layout.touchMin,
          paddingHorizontal: size === 'lg' ? spacing.xl : spacing.lg,
          paddingVertical: spacing.sm,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: border,
          backgroundColor: background,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.sm,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={foreground} accessibilityElementsHidden />
      ) : icon && iconPosition === 'start' ? (
        <Icon name={icon} size={iconSize} color={foreground} />
      ) : null}
      <AppText variant={textVariant} color={foreground} align="center" numberOfLines={2} style={{ flexShrink: 1 }}>
        {text}
      </AppText>
      {!loading && icon && iconPosition === 'end' ? (
        <Icon name={icon} size={iconSize} color={foreground} />
      ) : null}
    </Pressable>
  );
}
