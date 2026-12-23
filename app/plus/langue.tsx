import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import type { Language, TranslationKey } from '@/i18n/translate';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, spacing } from '@/theme/tokens';
import { AppText, DetailHeader, Icon, Screen } from '@/ui';

interface Feedback {
  tone: 'success' | 'error';
  key: TranslationKey;
}

const LANGUAGES: readonly Language[] = ['fr', 'ar'];

/**
 * 19 — Langue : sélection FR / AR, aperçu immédiat et application du sens de lecture.
 * Le rechargement natif n'est déclenché que si le sens doit changer.
 */
export default function LanguageScreen() {
  const { t, language, setLanguage } = useI18n();
  const { colors } = useTheme();
  const [busy, setBusy] = useState<Language | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const choose = async (next: Language): Promise<void> => {
    if (busy !== null || next === language) return;
    setBusy(next);
    setFeedback(null);
    const result = await setLanguage(next);
    setBusy(null);
    if (result === 'save-failed') setFeedback({ tone: 'error', key: 'language.saveError' });
    else if (result === 'reload-failed') setFeedback({ tone: 'error', key: 'language.reloadError' });
    else if (result === 'reloading') setFeedback({ tone: 'success', key: 'language.applying' });
    else setFeedback({ tone: 'success', key: 'language.saved' });
  };

  const currentNative = language === 'fr' ? t('language.frenchNative') : t('language.arabicNative');

  return (
    <Screen header={<DetailHeader title={t('language.title')} testID="language-header" />} testID="screen-language">
      <View style={{ gap: spacing.xs }}>
        <AppText variant="bodyMd" color={colors.onSurfaceVariant}>
          {t('language.intro')}
        </AppText>
        <AppText variant="bodySm" color={colors.secondary}>
          {t('language.current', { language: currentNative })}
        </AppText>
      </View>

      <View
        style={{ gap: spacing.sm }}
        accessibilityRole="radiogroup"
        accessibilityLabel={t('language.title')}
        testID="language-options"
      >
        {LANGUAGES.map((option) => {
          const selected = option === language;
          const busyOption = busy === option;
          const label = option === 'fr' ? t('language.frenchNative') : t('language.arabicNative');
          const description =
            option === 'fr' ? t('language.frenchDesc') : t('language.arabicDesc');
          return (
            <Pressable
              key={option}
              onPress={() => {
                void choose(option);
              }}
              disabled={busy !== null}
              accessibilityRole="radio"
              accessibilityLabel={
                selected
                  ? t('language.selectedA11y', { language: label })
                  : t('language.selectA11y', { language: label })
              }
              accessibilityState={{ checked: selected, disabled: busy !== null }}
              testID={`language-${option}`}
              style={({ pressed }) => ({
                minHeight: layout.touchMin,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                padding: spacing.lg,
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: selected ? colors.primary : colors.outlineVariant,
                backgroundColor: selected
                  ? colors.primaryContainer
                  : pressed
                    ? colors.surfaceContainerHigh
                    : colors.surfaceContainer,
                opacity: busy !== null && !busyOption ? 0.6 : 1,
              })}
            >
              <Icon
                name={selected ? 'radio_button_checked' : 'radio_button_unchecked'}
                size={22}
                color={selected ? colors.primary : colors.outline}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <AppText
                  variant={option === 'ar' ? 'arabicLabel' : 'titleMd'}
                  color={selected ? colors.onPrimaryContainer : colors.onSurface}
                >
                  {label}
                </AppText>
                <AppText
                  variant="bodySm"
                  color={selected ? colors.onPrimaryContainer : colors.onSurfaceVariant}
                >
                  {description}
                </AppText>
              </View>
              {busyOption ? (
                <AppText variant="bodySm" color={colors.onPrimaryContainer}>
                  {t('language.applying')}
                </AppText>
              ) : selected ? (
                <Icon name="check_circle" size={22} color={colors.primary} />
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {feedback ? (
        <AppText
          variant="bodySm"
          color={feedback.tone === 'error' ? colors.error : colors.success}
          accessibilityRole={feedback.tone === 'error' ? 'alert' : undefined}
          testID="language-feedback"
        >
          {t(feedback.key)}
        </AppText>
      ) : null}

      <AppText variant="bodySm" color={colors.onSurfaceVariant}>
        {t('language.restartNote')}
      </AppText>
    </Screen>
  );
}
