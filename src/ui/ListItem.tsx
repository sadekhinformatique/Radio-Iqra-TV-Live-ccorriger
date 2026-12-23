import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface ListItemProps {
  title: string;
  description?: string;
  icon?: IconName;
  /** Couleur de l'icône ; par défaut `primary`. */
  iconColor?: string;
  trailing?: ReactNode;
  /** Si fourni, la ligne devient un bouton ; sinon simple ligne d'information. */
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Affiche le chevron de navigation (par défaut vrai quand `onPress` est fourni). */
  showChevron?: boolean;
  disabled?: boolean;
  testID?: string;
}

/** Ligne de liste ou de menu : icône, titre, description facultative, action réelle. */
export function ListItem({
  title,
  description,
  icon,
  iconColor,
  trailing,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  showChevron = Boolean(onPress),
  disabled = false,
  testID,
}: ListItemProps) {
  const { colors } = useTheme();

  const content = (
    <>
      {icon ? (
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: radius.full,
            backgroundColor: colors.surfaceContainerHigh,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} size={22} color={iconColor ?? colors.primary} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="titleMd" color={colors.onSurface}>
          {title}
        </AppText>
        {description ? (
          <AppText variant="bodySm" color={colors.onSurfaceVariant}>
            {description}
          </AppText>
        ) : null}
      </View>
      {trailing}
      {onPress && showChevron ? (
        <Icon name="chevron_right" size={22} color={colors.outline} />
      ) : null}
    </>
  );

  const base = {
    minHeight: 56,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.md,
    borderRadius: radius.md,
  };

  if (onPress) {
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? title}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [
          base,
          { backgroundColor: pressed ? colors.surfaceContainerHigh : 'transparent', opacity: disabled ? 0.45 : 1 },
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View testID={testID} style={base}>
      {content}
    </View>
  );
}
