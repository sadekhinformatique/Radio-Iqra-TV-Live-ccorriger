import { Text, type TextProps } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import type { TextRole } from '@/theme/tokens';

export interface AppTextProps extends TextProps {
  /** Rôle typographique du design system (police, taille, interlignage). */
  variant?: TextRole;
  /** Couleur explicite ; par défaut `onSurface` du thème actif. */
  color?: string;
  align?: 'left' | 'right' | 'center' | 'justify' | 'auto';
}

/**
 * Texte de l'application : applique automatiquement la police adaptée à la langue
 * (Crimson Pro / PT Sans en français, Amiri en arabe) et la couleur du thème.
 */
export function AppText({ variant = 'bodyMd', color, align, style, ...rest }: AppTextProps) {
  const { colors, typography } = useTheme();
  const { language, isRTL } = useI18n();
  const base = typography[variant];
  const naturalAlign = align ?? (isRTL ? 'right' : 'left');

  return (
    <Text
      {...rest}
      style={[
        base,
        {
          color: color ?? colors.onSurface,
          textAlign: naturalAlign,
          writingDirection: language === 'ar' ? 'rtl' : 'ltr',
          includeFontPadding: false,
        },
        style,
      ]}
    />
  );
}
