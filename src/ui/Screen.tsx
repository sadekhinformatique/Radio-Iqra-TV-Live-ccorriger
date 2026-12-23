import type { ReactNode } from 'react';
import {
  RefreshControl,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/ThemeProvider';
import { layout, spacing } from '@/theme/tokens';

export interface ScreenProps {
  /** En-tête rendu hors zone défilante (TabHeader ou DetailHeader). */
  header?: ReactNode;
  /** Contenu défilant (défaut : vrai). */
  scroll?: boolean;
  /** Marges latérales de 16 px (défaut : vrai). */
  padded?: boolean;
  /** Ajoute la marge haute de la zone de statut si aucun en-tête n'est fourni. */
  topInset?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  keyboardShouldPersistTaps?: 'always' | 'never' | 'handled';
  contentContainerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: ReactNode;
}

/**
 * Conteneur d'écran : fond `surface` du thème, marges 16 px, dégagement bas
 * de 144 px pour le mini-lecteur et la barre d'onglets (contenu défilant).
 */
export function Screen({
  header,
  scroll = true,
  padded = true,
  topInset = false,
  refreshing = false,
  onRefresh,
  keyboardShouldPersistTaps = 'handled',
  contentContainerStyle,
  style,
  testID,
  children,
}: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const horizontal = padded ? layout.pageMargin : 0;

  return (
    <View
      testID={testID}
      style={[
        {
          flex: 1,
          backgroundColor: colors.surface,
          paddingTop: topInset && !header ? insets.top : 0,
        },
        style,
      ]}
    >
      {header}
      {scroll ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            {
              paddingHorizontal: horizontal,
              paddingTop: spacing.lg,
              paddingBottom: layout.contentBottomPadding + insets.bottom,
              gap: spacing.xl,
            },
            contentContainerStyle,
          ]}
          keyboardShouldPersistTaps={keyboardShouldPersistTaps}
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
                progressBackgroundColor={colors.surfaceContainer}
              />
            ) : undefined
          }
        >
          {children}
        </ScrollView>
      ) : (
        <View
          style={[
            {
              flex: 1,
              paddingHorizontal: horizontal,
              paddingTop: spacing.lg,
              paddingBottom: spacing.lg + insets.bottom,
              gap: spacing.xl,
            },
            contentContainerStyle,
          ]}
        >
          {children}
        </View>
      )}
    </View>
  );
}
