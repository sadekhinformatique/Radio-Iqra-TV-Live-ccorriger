import { useState } from 'react';
import {
  Pressable,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

import { IconButton } from './IconButton';

export interface VolumeControlProps {
  /** Volume entre 0 et 1. */
  value: number;
  onChange: (value: number) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const STEP = 0.1;

/**
 * Contrôle de volume sans dépendance native : boutons −/+ et piste touchable,
 * exposée comme un réglage accessible (valeur en pourcentage, actions +/-).
 */
export function VolumeControl({ value, onChange, style, testID }: VolumeControlProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [trackWidth, setTrackWidth] = useState(0);

  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  const clamp = (next: number): number => Math.min(1, Math.max(0, next));

  const handleTrackPress = (event: GestureResponderEvent): void => {
    if (trackWidth <= 0) return;
    onChange(clamp(event.nativeEvent.locationX / trackWidth));
  };

  const handleLayout = (event: LayoutChangeEvent): void => {
    setTrackWidth(event.nativeEvent.layout.width);
  };

  const handleAccessibilityAction = (actionName: string): void => {
    if (actionName === 'increment') onChange(clamp(value + STEP));
    else if (actionName === 'decrement') onChange(clamp(value - STEP));
  };

  return (
    <View
      testID={testID}
      style={[
        { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
        style,
      ]}
    >
      <IconButton
        icon="volume_down"
        accessibilityLabel={t('player.volumeDownA11y')}
        onPress={() => onChange(clamp(value - STEP))}
        color={colors.darkOnSurfaceVariant}
        iconSize={20}
        testID={testID ? `${testID}-down` : undefined}
      />
      <Pressable
        onPress={handleTrackPress}
        onLayout={handleLayout}
        accessibilityRole="adjustable"
        accessibilityLabel={t('player.volumeA11y')}
        accessibilityValue={{
          min: 0,
          max: 100,
          now: percent,
          text: t('player.volumeValue', { percent }),
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => handleAccessibilityAction(event.nativeEvent.actionName)}
        style={{ flex: 1, height: 48, justifyContent: 'center' }}
        testID={testID ? `${testID}-track` : undefined}
      >
        <View
          style={{
            height: 6,
            borderRadius: radius.full,
            backgroundColor: colors.darkSurfaceContainerHigh,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              width: `${percent}%`,
              height: '100%',
              borderRadius: radius.full,
              backgroundColor: colors.or,
            }}
          />
        </View>
      </Pressable>
      <IconButton
        icon="volume_up"
        accessibilityLabel={t('player.volumeUpA11y')}
        onPress={() => onChange(clamp(value + STEP))}
        color={colors.or}
        iconSize={20}
        testID={testID ? `${testID}-up` : undefined}
      />
    </View>
  );
}
