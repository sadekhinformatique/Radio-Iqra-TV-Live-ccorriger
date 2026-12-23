import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { I18nManager, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { applyLanguageDirection } from '@/i18n/direction';
import { useI18n } from '@/i18n/I18nProvider';
import type { Language } from '@/i18n/translate';
import { useSettings } from '@/settings/SettingsProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing, type TextRole } from '@/theme/tokens';
import { AppText, BrandMark, Button, Icon } from '@/ui';

type BusyState = 'start' | 'language' | null;

const LANGUAGE_OPTIONS: readonly Language[] = ['fr', 'ar'];

/**
 * 02 — Bienvenue : choix de la langue (aperçu immédiat), « Passer » (langue de l'appareil),
 * « Commencer » (persiste l'onboarding puis applique le sens de lecture si besoin).
 */
export default function WelcomeScreen() {
  const { colors, scheme } = useTheme();
  const { language, t, setLanguage } = useI18n();
  const { settings, updateSettings } = useSettings();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState<BusyState>(null);
  const [saveError, setSaveError] = useState(false);

  const selectLanguage = async (next: Language): Promise<void> => {
    if (busy !== null || next === language) return;
    setBusy('language');
    setSaveError(false);
    const result = await setLanguage(next, { markChosen: false, applyDirection: false });
    if (result === 'save-failed') setSaveError(true);
    setBusy(null);
  };

  const finishOnboarding = async (): Promise<void> => {
    if (busy !== null) return;
    setBusy('start');
    setSaveError(false);
    const saved = await updateSettings({
      onboardingSeen: true,
      languageChosen: true,
      language,
    });
    if (!saved) {
      setSaveError(true);
      setBusy(null);
      return;
    }
    // Recharge natif uniquement si le sens de lecture doit changer ; sinon navigation immédiate.
    await applyLanguageDirection(language, I18nManager.isRTL);
    router.replace('/direct');
  };

  // Si l'onboarding est déjà terminé (y compris après un rechargement RTL déclenché
  // pendant « Commencer »), ne jamais rester bloqué sur Bienvenue.
  if (settings.onboardingSeen) return <Redirect href="/direct" />;

  const alternateLanguage: Language = language === 'fr' ? 'ar' : 'fr';
  const alternateLabel = language === 'fr' ? t('welcome.arabic') : t('welcome.french');
  const alternateVariant: TextRole = language === 'fr' ? 'arabicLabel' : 'labelMd';

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface, paddingTop: insets.top }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.md,
          paddingBottom: spacing.xl + insets.bottom,
          gap: spacing.xl,
        }}
        showsVerticalScrollIndicator={false}
        testID="screen-bienvenue"
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: spacing.sm,
          }}
        >
          <Pressable
            onPress={() => void selectLanguage(alternateLanguage)}
            disabled={busy !== null}
            accessibilityRole="button"
            accessibilityLabel={t('welcome.languagePrompt')}
            accessibilityState={{ disabled: busy !== null }}
            testID="welcome-language-toggle"
            style={({ pressed }) => ({
              minHeight: layout.touchMin,
              paddingHorizontal: spacing.md,
              borderRadius: radius.full,
              borderWidth: 1,
              borderColor: colors.outlineVariant,
              backgroundColor: colors.surfaceContainer,
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.xs,
              opacity: pressed || busy !== null ? 0.7 : 1,
            })}
          >
            <Icon name="translate" size={18} color={colors.primary} />
            <AppText variant={alternateVariant} color={colors.primary}>
              {alternateLabel}
            </AppText>
          </Pressable>

          <Pressable
            onPress={() => void finishOnboarding()}
            disabled={busy !== null}
            accessibilityRole="button"
            accessibilityLabel={t('welcome.skip')}
            accessibilityState={{ disabled: busy !== null }}
            testID="welcome-skip"
            style={({ pressed }) => ({
              minHeight: layout.touchMin,
              minWidth: layout.touchMin,
              paddingHorizontal: spacing.md,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed || busy !== null ? 0.6 : 1,
            })}
          >
            <AppText variant="labelLg" color={colors.onSurfaceVariant} align="center">
              {t('welcome.skip')}
            </AppText>
          </Pressable>
        </View>

        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.xl,
            paddingVertical: spacing.lg,
          }}
        >
          <BrandMark />

          <View style={{ alignItems: 'center', gap: spacing.md }}>
            <AppText
              variant="labelMd"
              color={colors.secondary}
              align="center"
              style={{ textTransform: 'uppercase', letterSpacing: 1.2 }}
            >
              {t('app.name')}
            </AppText>
            <AppText
              variant="displayLgMobile"
              color={colors.primary}
              align="center"
              accessibilityRole="header"
            >
              {t('welcome.title')}
            </AppText>
            <AppText variant="bodyLg" color={colors.onSurfaceVariant} align="center">
              {t('welcome.description')}
            </AppText>
          </View>

          <View style={{ width: '100%', alignItems: 'center', gap: spacing.sm }}>
            <AppText variant="labelMd" color={colors.onSurfaceVariant} align="center">
              {t('welcome.languagePrompt')}
            </AppText>
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={t('welcome.languagePrompt')}
              style={{
                width: '100%',
                flexDirection: 'row',
                padding: spacing.xs,
                gap: spacing.xs,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.outlineVariant,
                backgroundColor: colors.surfaceContainer,
              }}
            >
              {LANGUAGE_OPTIONS.map((option) => {
                const selected = option === language;
                const isArabic = option === 'ar';
                const label = isArabic ? t('welcome.arabic') : t('welcome.french');
                const variant: TextRole =
                  isArabic && language === 'fr' ? 'arabicLabel' : 'labelLg';

                return (
                  <Pressable
                    key={option}
                    testID={`welcome-lang-${option}`}
                    onPress={() => void selectLanguage(option)}
                    disabled={busy !== null}
                    accessibilityRole="radio"
                    accessibilityLabel={label}
                    accessibilityState={{ checked: selected, disabled: busy !== null }}
                    style={({ pressed }) => ({
                      flex: 1,
                      minHeight: layout.touchMin,
                      borderRadius: radius.sm,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: selected ? colors.primary : 'transparent',
                      opacity: pressed ? 0.8 : 1,
                    })}
                  >
                    <AppText
                      variant={variant}
                      color={selected ? colors.onPrimary : colors.onSurface}
                      align="center"
                    >
                      {label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <View style={{ gap: spacing.sm, paddingBottom: spacing.sm }}>
          {saveError ? (
            <AppText variant="bodySm" color={colors.error} align="center" accessibilityRole="alert">
              {t('welcome.saveError')}
            </AppText>
          ) : null}
          <Button
            label={t('welcome.start')}
            onPress={() => void finishOnboarding()}
            icon="arrow_forward"
            iconPosition="end"
            size="lg"
            fullWidth
            loading={busy === 'start'}
            loadingLabel={t('language.applying')}
            testID="welcome-start"
          />
        </View>
      </ScrollView>
    </View>
  );
}
