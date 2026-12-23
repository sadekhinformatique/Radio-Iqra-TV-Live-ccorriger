import { useState } from 'react';
import { Linking, View } from 'react-native';

import { activeStation } from '../../config/stations';
import { useI18n } from '@/i18n/I18nProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText, Card, DetailHeader, Divider, ListItem, Screen, StateView } from '@/ui';
import { contactActionUrl, contactChannels, type ContactChannel } from '@/utils/contact';

/**
 * 16 — Contact : uniquement les coordonnées officielles fournies par la station.
 * Tant qu'elles manquent (B-04), l'écran affiche un état honnête sans bouton mort.
 */
export default function ContactScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [actionError, setActionError] = useState(false);

  const contact = activeStation.contact;
  const channels = contactChannels(contact);
  const address = contact.address?.trim() ?? '';
  const isEmpty = channels.length === 0 && address.length === 0;

  const openChannel = async (channel: ContactChannel): Promise<void> => {
    setActionError(false);
    try {
      await Linking.openURL(contactActionUrl(channel));
    } catch {
      setActionError(true);
    }
  };

  return (
    <Screen
      header={<DetailHeader title={t('contact.title')} testID="contact-header" />}
      testID="screen-contact"
    >
      <AppText variant="headlineMd" color={colors.onSurface}>
        {activeStation.name}
      </AppText>

      {isEmpty ? (
        <StateView
          kind="empty"
          icon="contact_page"
          title={t('contact.emptyTitle')}
          message={t('contact.emptyMessage')}
          testID="contact-empty"
        />
      ) : (
        <Card padded={false}>
          {channels.map((channel, index) => (
            <View key={channel.kind}>
              {index > 0 || address.length > 0 ? <Divider /> : null}
              <ListItem
                icon={channel.kind === 'email' ? 'mail' : 'phone'}
                title={channel.value}
                description={channel.kind === 'email' ? t('contact.email') : t('contact.phone')}
                onPress={() => {
                  void openChannel(channel);
                }}
                accessibilityLabel={
                  channel.kind === 'email'
                    ? t('contact.openEmailA11y', { email: channel.value })
                    : t('contact.callA11y', { phone: channel.value })
                }
                testID={`contact-${channel.kind}`}
              />
            </View>
          ))}
          {address.length > 0 ? (
            <>
              {channels.length > 0 ? <Divider /> : null}
              <ListItem
                icon="place"
                title={address}
                description={t('contact.address')}
                showChevron={false}
                testID="contact-address"
              />
            </>
          ) : null}
        </Card>
      )}

      {actionError ? (
        <AppText variant="bodySm" color={colors.error} accessibilityRole="alert">
          {t('contact.actionFailed')}
        </AppText>
      ) : null}
    </Screen>
  );
}
