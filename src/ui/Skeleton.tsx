import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius as radii } from '@/theme/tokens';

export interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Bloc de chargement neutre (sans contenu factice), masqué aux lecteurs d'écran. */
export function Skeleton({ width = '100%', height = 16, radius = radii.sm, style, testID }: SkeletonProps) {
  const { colors } = useTheme();
  return (
    <View
      testID={testID}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: radius, backgroundColor: colors.surfaceContainerHigh }, style]}
    />
  );
}
