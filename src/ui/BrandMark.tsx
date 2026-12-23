import { Image, View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { layout } from '@/theme/tokens';

const officialLogo = require('../../assets/images/logo-official-transparent.png');

export interface BrandMarkProps {
  size?: number;
  testID?: string;
}

/**
 * Logo officiel de RADIO IQRA BF fourni par la radio (B-03 levé).
 * Image locale embarquée, aucun chargement réseau.
 */
export function BrandMark({ size = layout.logoPlaceholderSize, testID }: BrandMarkProps) {
  const { t } = useI18n();

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('welcome.logoA11y')}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <Image
        source={officialLogo}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessible={false}
      />
    </View>
  );
}
