import { useState } from 'react';
import {
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface TextFieldProps
  extends Omit<TextInputProps, 'style' | 'placeholderTextColor' | 'selectionColor'> {
  /** Libellé visible, associé au champ pour les lecteurs d'écran. */
  label: string;
  /** Message d'erreur affiché sous le champ (annonce polie). */
  error?: string;
  /** Aide ou consigne affichée sous le champ. */
  hint?: string;
  /** Icône décorative à gauche du texte. */
  icon?: IconName;
  containerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Champ de saisie accessible : libellé associé, cible ≥ 48 px, états focus/erreur,
 * sens de lecture adapté à la langue. `testID` s'applique au TextInput.
 */
export function TextField({
  label,
  error,
  hint,
  icon,
  editable = true,
  onFocus,
  onBlur,
  containerStyle,
  testID,
  accessibilityLabel,
  ...rest
}: TextFieldProps) {
  const { colors, typography } = useTheme();
  const { language, isRTL } = useI18n();
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error);
  const borderColor = hasError
    ? colors.error
    : focused
      ? colors.primary
      : colors.outlineVariant;
  const describedBy = hasError ? `${label}, ${error}` : hint ? `${label}, ${hint}` : label;

  return (
    <View style={[{ gap: spacing.xs }, containerStyle]}>
      <AppText variant="labelMd" color={colors.onSurfaceVariant}>
        {label}
      </AppText>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          minHeight: layout.touchMin,
          paddingHorizontal: spacing.md,
          borderRadius: radius.md,
          borderWidth: focused || hasError ? 1.5 : 1,
          borderColor,
          backgroundColor: colors.surfaceContainer,
          opacity: editable ? 1 : 0.6,
        }}
      >
        {icon ? <Icon name={icon} size={20} color={colors.onSurfaceVariant} /> : null}
        <TextInput
          {...rest}
          testID={testID}
          editable={editable}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          accessibilityLabel={accessibilityLabel ?? describedBy}
          placeholderTextColor={colors.onSurfaceVariant}
          selectionColor={colors.primary}
          style={[
            typography.bodyLg,
            {
              flex: 1,
              minHeight: layout.touchMin - 2,
              color: colors.onSurface,
              textAlign: isRTL ? 'right' : 'left',
              writingDirection: language === 'ar' ? 'rtl' : 'ltr',
            },
          ]}
        />
      </View>
      {hasError ? (
        <AppText variant="bodySm" color={colors.error} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="bodySm" color={colors.onSurfaceVariant}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}
