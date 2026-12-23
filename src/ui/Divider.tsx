import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

export interface DividerProps {
  style?: StyleProp<ViewStyle>;
}

/** Filet horizontal 1 px, couleur `outlineVariant` du thème. */
export function Divider({ style }: DividerProps) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[{ height: 1, backgroundColor: colors.outlineVariant }, style]}
    />
  );
}
