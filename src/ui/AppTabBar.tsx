import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import type { TranslationKey } from '@/i18n/translate';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface TabItemConfig {
  icon: IconName;
  labelKey: TranslationKey;
}

/** Configuration des 5 onglets, alignée sur le design system (icônes Material Symbols). */
export const TAB_ITEMS: Record<string, TabItemConfig> = {
  direct: { icon: 'radio', labelKey: 'tabs.direct' },
  emissions: { icon: 'library_music', labelKey: 'tabs.emissions' },
  priere: { icon: 'mosque', labelKey: 'tabs.priere' },
  qibla: { icon: 'explore', labelKey: 'tabs.qibla' },
  plus: { icon: 'menu', labelKey: 'tabs.plus' },
};

/**
 * Barre d'onglets personnalisée : 64 px + zone sûre basse, 5 cibles ≥ 48 px,
 * libellés localisés et état sélectionné accessible (rôle tab + selected).
 */
export function AppTabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const activeRoute = state.routes[state.index];

  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: colors.surfaceContainer,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.outlineVariant,
        paddingBottom: insets.bottom,
      }}
    >
      {state.routes.map((route) => {
        const item = TAB_ITEMS[route.name];
        if (!item) return null;
        const selected = activeRoute?.key === route.key;
        const label = t(item.labelKey);

        return (
          <Pressable
            key={route.key}
            testID={`tab-${route.name}`}
            onPress={() => navigateToTab(route.key)}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            style={({ pressed }) => ({
              flex: 1,
              minHeight: layout.tabBarHeight,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              paddingVertical: 6,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <View
              style={{
                minWidth: 44,
                height: 28,
                paddingHorizontal: 10,
                borderRadius: radius.full,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: selected ? colors.primaryContainer : 'transparent',
              }}
            >
              <Icon
                name={item.icon}
                size={22}
                color={selected ? colors.onPrimaryContainer : colors.onSurfaceVariant}
              />
            </View>
            <AppText
              variant="labelSm"
              color={selected ? colors.primary : colors.onSurfaceVariant}
              align="center"
              numberOfLines={1}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
