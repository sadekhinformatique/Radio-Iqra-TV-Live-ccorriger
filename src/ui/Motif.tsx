import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Rect } from 'react-native-svg';

export interface MotifProps {
  size?: number;
  color?: string;
  opacity?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Motif identitaire : étoile octogonale (Rub el Hizb stylisée) en filigrane.
 * Purement décoratif, jamais porteur d'information.
 */
export function Motif({ size = 200, color = '#C9A44C', opacity = 0.08, style, testID }: MotifProps) {
  return (
    <View
      testID={testID}
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width: size, height: size, opacity }, style]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 120 120" fill="none">
        <Circle cx="60" cy="60" r="55" stroke={color} strokeWidth="1" />
        <Rect x="25" y="25" width="70" height="70" stroke={color} strokeWidth="1" />
        <Rect
          x="25"
          y="25"
          width="70"
          height="70"
          stroke={color}
          strokeWidth="1"
          transform="rotate(45 60 60)"
        />
        <Circle cx="60" cy="60" r="9" stroke={color} strokeWidth="1" />
      </Svg>
    </View>
  );
}
