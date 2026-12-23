import { useRouter } from 'expo-router';

import { useI18n } from '@/i18n/I18nProvider';
import { DetailHeader, Screen, StateView } from '@/ui';

/** Route inconnue : page honnête avec retour réel à l'accueil. */
export default function NotFoundScreen() {
  const { t } = useI18n();
  const router = useRouter();

  return (
    <Screen
      scroll={false}
      header={<DetailHeader title={t('notFound.title')} />}
      contentContainerStyle={{ justifyContent: 'center' }}
      testID="screen-not-found"
    >
      <StateView
        kind="empty"
        icon="help_outline"
        title={t('notFound.title')}
        message={t('notFound.message')}
        actionLabel={t('notFound.backHome')}
        onAction={() => router.replace('/')}
        testID="not-found"
      />
    </Screen>
  );
}
