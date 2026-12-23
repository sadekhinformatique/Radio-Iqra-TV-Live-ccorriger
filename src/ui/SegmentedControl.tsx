import { Pressable, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: IconName;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
  disabled?: boolean;
  testID?: string;
}

/** Sélecteur segmenté à 2–3 options (cible ≥ 48 px, rôle radio accessible). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  disabled = false,
  testID,
}: SegmentedControlProps<T>) {
  const { colors } = useTheme();

  return (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: 'row',
        padding: spacing.xs,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        backgroundColor: colors.surfaceContainer,
        gap: spacing.xs,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        const foreground = selected ? colors.onPrimary : colors.onSurface;
        return (
          <Pressable
            key={option.value}
            testID={testID ? `${testID}-${option.value}` : undefined}
            onPress={() => onChange(option.value)}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected, disabled }}
            style={({ pressed }) => ({
              flex: 1,
              minHeight: layout.touchMin,
              borderRadius: radius.sm,
              paddingHorizontal: spacing.xs,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: spacing.xs,
              backgroundColor: selected ? colors.primary : 'transparent',
              opacity: pressed ? 0.8 : 1,
            })}
          >
            {option.icon ? (
              <Icon
                name={option.icon}
                size={16}
                color={selected ? colors.onPrimary : colors.onSurfaceVariant}
              />
            ) : null}
            <AppText variant="labelMd" color={foreground} align="center" numberOfLines={1} style={{ flexShrink: 1 }}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
