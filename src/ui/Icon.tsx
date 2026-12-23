import { Text, type StyleProp, type TextStyle } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { fontFamily } from '@/theme/tokens';

import { ICON_CODEPOINTS, type IconName } from './icon-codepoints';

export type { IconName };

export interface IconProps {
  name: IconName;
  size?: number;
  color: string;
  style?: StyleProp<TextStyle>;
  /** Force ou désactive le miroir RTL (par défaut : seulement les icônes directionnelles). */
  mirrorInRtl?: boolean;
  testID?: string;
}

/** Icônes directionnelles qui doivent être reflétées en arabe (RTL). */
const MIRRORED_IN_RTL: ReadonlySet<IconName> = new Set<IconName>([
  'arrow_back',
  'arrow_forward',
  'chevron_right',
  'chevron_left',
]);

/**
 * Icône Material Symbols Outlined embarquée (TTF sous-ensemblé, Apache 2.0).
 * Purement décorative : le libellé accessible est porté par le composant parent.
 */
export function Icon({ name, size = 24, color, style, mirrorInRtl, testID }: IconProps) {
  const { isRTL } = useI18n();
  const shouldMirror = mirrorInRtl ?? MIRRORED_IN_RTL.has(name);

  return (
    <Text
      testID={testID}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no"
      allowFontScaling={false}
      style={[
        {
          width: size,
          height: size,
          fontFamily: fontFamily.icons,
          fontSize: size,
          lineHeight: size,
          color,
          textAlign: 'center',
          includeFontPadding: false,
        },
        isRTL && shouldMirror ? { transform: [{ scaleX: -1 }] } : null,
        style,
      ]}
    >
      {String.fromCodePoint(ICON_CODEPOINTS[name])}
    </Text>
  );
}
