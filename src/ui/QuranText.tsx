import { Text } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { fontFamily } from '@/theme/tokens';

export interface QuranTextProps {
  children: string;
  /** Taille du texte coranique : compact, standard ou mise en avant. */
  size?: 'sm' | 'md' | 'lg';
  align?: 'left' | 'right' | 'center';
  testID?: string;
}

/**
 * Texte coranique arabe : toujours en Amiri avec interlignage généreux,
 * indépendamment de la langue de l'interface.
 */
export function QuranText({ children, size = 'md', align = 'right', testID }: QuranTextProps) {
  const { colors } = useTheme();
  const fontSize = size === 'lg' ? 30 : size === 'sm' ? 20 : 24;

  return (
    <Text
      testID={testID}
      accessibilityLanguage="ar"
      style={{
        fontFamily: fontFamily.arabic,
        fontSize,
        lineHeight: Math.round(fontSize * 1.9),
        color: colors.onSurface,
        textAlign: align,
        writingDirection: 'rtl',
      }}
    >
      {children}
    </Text>
  );
}
