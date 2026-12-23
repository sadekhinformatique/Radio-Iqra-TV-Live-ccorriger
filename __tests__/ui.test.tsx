import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { translate } from '@/i18n/translate';
import {
  AppTabBar,
  AppText,
  Badge,
  Button,
  Card,
  DetailHeader,
  Divider,
  Icon,
  IconButton,
  ListItem,
  Motif,
  Screen,
  SegmentedControl,
  Skeleton,
  StateView,
  TabHeader,
  TextField,
} from '@/ui';
import { ICON_CODEPOINTS } from '@/ui/icon-codepoints';
import { lightColors } from '@/theme/tokens';

import { AR_SETTINGS, FR_SETTINGS, renderWithProviders, seedSettings } from './test-utils';

function flatStyle(element: { props: { style?: unknown } }) {
  return StyleSheet.flatten(element.props.style as never) ?? {};
}

describe('AppText et Icon — typographie, direction et miroir RTL', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('applique le rôle typographique français et la couleur du thème', async () => {
    await seedSettings(FR_SETTINGS);
    await renderWithProviders(
      <AppText testID="txt" variant="displayLgMobile">
        Accueil
      </AppText>,
    );
    await waitFor(() => {
      const style = flatStyle(screen.getByTestId('txt'));
      expect(style.fontFamily).toBe('CrimsonPro_700Bold');
      expect(style.textAlign).toBe('left');
      expect(style.writingDirection).toBe('ltr');
    });
    expect(screen.getByText('Accueil')).toHaveStyle({ color: lightColors.onSurface });
  });

  it('passe en Amiri, aligné à droite et en RTL quand la langue est l’arabe', async () => {
    await seedSettings(AR_SETTINGS);
    await renderWithProviders(
      <AppText testID="txt" variant="displayLgMobile">
        الرئيسية
      </AppText>,
    );
    await waitFor(() => {
      const style = flatStyle(screen.getByTestId('txt'));
      expect(style.fontFamily).toBe('Amiri_700Bold');
      expect(style.textAlign).toBe('right');
      expect(style.writingDirection).toBe('rtl');
    });
    expect(screen.getByText('الرئيسية')).toBeTruthy();
  });

  it('traduit l’alignement explicite', async () => {
    await seedSettings(FR_SETTINGS);
    await renderWithProviders(
      <AppText testID="txt" align="center" color="#123456">
        Titre
      </AppText>,
    );
    await waitFor(() => expect(flatStyle(screen.getByTestId('txt')).textAlign).toBe('center'));
    expect(screen.getByTestId('txt')).toHaveStyle({ color: '#123456' });
  });

  it('affiche le bon glyphe Material Symbols et le masque aux lecteurs d’écran', async () => {
    await renderWithProviders(<Icon name="radio" color="#C9A44C" testID="ic" />);
    const icon = screen.getByTestId('ic', { includeHiddenElements: true });
    expect(icon.props.children).toBe(String.fromCodePoint(ICON_CODEPOINTS.radio));
    expect(icon).toHaveProp('accessibilityElementsHidden', true);
    expect(flatStyle(icon).fontFamily).toBe('MaterialSymbolsOutlined');
    expect(flatStyle(icon).fontSize).toBe(24);
    // Masqué aux lecteurs d'écran : introuvable avec les requêtes accessibles par défaut.
    expect(screen.queryByTestId('ic')).toBeNull();
  });

  it('ne reflète pas une icône non directionnelle en arabe', async () => {
    await seedSettings(AR_SETTINGS);
    await renderWithProviders(<Icon name="radio" color="#C9A44C" testID="ic" />);
    await waitFor(() =>
      expect(
        screen.getByTestId('ic', { includeHiddenElements: true }).props.children,
      ).toBeTruthy(),
    );
    const icon = screen.getByTestId('ic', { includeHiddenElements: true });
    expect(flatStyle(icon).transform).toBeUndefined();
  });

  it('reflète horizontalement les flèches en arabe (sens de lecture)', async () => {
    await seedSettings(AR_SETTINGS);
    await renderWithProviders(<Icon name="arrow_back" color="#C9A44C" testID="ic" />);
    await waitFor(() =>
      expect(
        flatStyle(screen.getByTestId('ic', { includeHiddenElements: true })).transform,
      ).toEqual([{ scaleX: -1 }]),
    );
  });

  it('laisse les flèches non reflétées en français', async () => {
    await seedSettings(FR_SETTINGS);
    await renderWithProviders(<Icon name="arrow_back" color="#C9A44C" testID="ic" />);
    await waitFor(() =>
      expect(
        flatStyle(screen.getByTestId('ic', { includeHiddenElements: true })).fontFamily,
      ).toBe('MaterialSymbolsOutlined'),
    );
    const icon = screen.getByTestId('ic', { includeHiddenElements: true });
    expect(flatStyle(icon).transform).toBeUndefined();
  });
});

describe('Button et IconButton — actions accessibles', () => {
  it('déclenche onPress et expose label, rôle et état', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <Button label="Écouter le direct" onPress={onPress} icon="play_arrow" testID="btn" />,
    );
    const button = screen.getByTestId('btn');
    expect(button).toHaveProp('accessibilityRole', 'button');
    expect(button).toHaveProp('accessibilityLabel', 'Écouter le direct');
    expect(button).toHaveProp('accessibilityState', { disabled: false, busy: false });
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('bloque l’action et annonce le chargement', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <Button
        label="Écouter"
        loading
        loadingLabel="Connexion…"
        onPress={onPress}
        testID="btn"
      />,
    );
    const button = screen.getByTestId('btn');
    expect(button).toHaveProp('accessibilityState', { disabled: true, busy: true });
    expect(screen.getByText('Connexion…')).toBeTruthy();
    expect(screen.queryByText('Écouter')).toBeNull();
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('désactive le bouton et garde une cible ≥ 48 px', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <Button label="Réservé" disabled onPress={onPress} testID="btn" />,
    );
    const button = screen.getByTestId('btn');
    expect(button).toHaveProp('accessibilityState', { disabled: true, busy: false });
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(flatStyle(button).minHeight).toBeGreaterThanOrEqual(48);
  });

  it('IconButton impose un libellé accessible et une cible 48 × 48', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <IconButton icon="share" accessibilityLabel="Partager" onPress={onPress} testID="icon-btn" />,
    );
    const button = screen.getByTestId('icon-btn');
    expect(button).toHaveProp('accessibilityLabel', 'Partager');
    const style = flatStyle(button);
    expect(style.width).toBeGreaterThanOrEqual(48);
    expect(style.height).toBeGreaterThanOrEqual(48);
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('StateView — états homogènes', () => {
  it('affiche une erreur avec role alert et action réelle', async () => {
    const onAction = jest.fn();
    await renderWithProviders(
      <StateView
        kind="error"
        title="Direct indisponible"
        message="Réessayez dans un instant."
        actionLabel="Réessayer"
        onAction={onAction}
        testID="state"
      />,
    );
    expect(screen.getByTestId('state')).toHaveProp('accessibilityRole', 'alert');
    expect(screen.getByText('Direct indisponible')).toBeTruthy();
    expect(screen.getByText('Réessayez dans un instant.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('affiche l’état hors ligne sans bouton si aucune action n’est fournie', async () => {
    await renderWithProviders(
      <StateView kind="offline" title="Hors ligne" message="Vérifiez votre connexion." />,
    );
    expect(screen.getByText('Hors ligne')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('affiche un chargement avec titre et indicateur', async () => {
    await renderWithProviders(<StateView kind="loading" title="Chargement…" testID="state" />);
    expect(screen.getByText('Chargement…')).toBeTruthy();
    expect(screen.getByTestId('state')).toHaveProp('accessibilityLiveRegion', 'polite');
  });

  it('gère aussi les états vide et information', async () => {
    await renderWithProviders(
      <View>
        <StateView kind="empty" title="Aucune émission" />
        <StateView kind="info" title="Information" />
      </View>,
    );
    expect(screen.getByText('Aucune émission')).toBeTruthy();
    expect(screen.getByText('Information')).toBeTruthy();
  });
});

describe('SegmentedControl, ListItem, Card, Badge et composants de structure', () => {
  it('SegmentedControl notifie le changement et expose l’option cochée', async () => {
    const onChange = jest.fn();
    await renderWithProviders(
      <SegmentedControl
        accessibilityLabel="Méthode"
        value="a"
        onChange={onChange}
        options={[
          { value: 'a', label: 'Option A' },
          { value: 'b', label: 'Option B' },
        ]}
        testID="seg"
      />,
    );
    const selected = screen.getByTestId('seg-a');
    const other = screen.getByTestId('seg-b');
    expect(selected).toHaveProp('accessibilityState', { checked: true, disabled: false });
    expect(other).toHaveProp('accessibilityState', { checked: false, disabled: false });
    await fireEvent.press(other);
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('SegmentedControl désactivé ne déclenche rien', async () => {
    const onChange = jest.fn();
    await renderWithProviders(
      <SegmentedControl
        value="a"
        onChange={onChange}
        disabled
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
        testID="seg"
      />,
    );
    await fireEvent.press(screen.getByTestId('seg-b'));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByTestId('seg')).toHaveProp('accessibilityRole', 'radiogroup');
  });

  it('ListItem pressable déclenche onPress ; sans onPress reste informatif', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <View>
        <ListItem
          title="Paramètres"
          description="Langue, thème, alertes"
          icon="settings"
          onPress={onPress}
          testID="item-action"
        />
        <ListItem title="Version" trailing={<AppText>1.0.0</AppText>} testID="item-info" />
      </View>,
    );
    expect(screen.getByTestId('item-action')).toHaveProp('accessibilityRole', 'button');
    expect(screen.getByTestId('item-action')).toHaveProp('accessibilityLabel', 'Paramètres');
    await fireEvent.press(screen.getByTestId('item-action'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('item-info').props.accessibilityRole).toBeUndefined();
    expect(screen.getByText('1.0.0')).toBeTruthy();
  });

  it('Card devient bouton seulement si onPress est fourni', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <View>
        <Card onPress={onPress} accessibilityLabel="Ouvrir la fiche">
          <AppText>Fiche</AppText>
        </Card>
        <Card testID="static-card">
          <AppText>Statique</AppText>
        </Card>
      </View>,
    );
    await fireEvent.press(screen.getByLabelText('Ouvrir la fiche'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('static-card').props.accessibilityRole).toBeUndefined();
  });

  it('Badge affiche son libellé et une icône facultative', async () => {
    await renderWithProviders(<Badge label="Direct" tone="live" icon="sensors" testID="badge" />);
    expect(screen.getByText('Direct')).toBeTruthy();
    expect(screen.getByTestId('badge')).toHaveStyle({ backgroundColor: lightColors.live });
  });

  it('Screen, Header, Divider, Motif et Skeleton se rendent sans erreur', async () => {
    const onBack = jest.fn();
    await renderWithProviders(
      <Screen header={<DetailHeader title="Paramètres" onBack={onBack} testID="detail" />} testID="screen">
        <TabHeader brand testID="tab-header" />
        <Divider />
        <Motif testID="motif" />
        <Skeleton testID="skeleton" />
      </Screen>,
    );
    expect(screen.getByText('Paramètres')).toBeTruthy();
    expect(screen.getByText('RADIO IQRA BF')).toBeTruthy();
    expect(screen.getByTestId('detail-back')).toHaveProp('accessibilityLabel', 'Retour');
    await fireEvent.press(screen.getByTestId('detail-back'));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(
      screen.getByTestId('skeleton', { includeHiddenElements: true }),
    ).toHaveProp('accessibilityElementsHidden', true);
    expect(screen.queryByTestId('skeleton')).toBeNull();
  });
});

describe('TextField — champ de saisie accessible', () => {
  it('associe libellé, aide et saisie, et transmet onChangeText', async () => {
    const onChangeText = jest.fn();
    await renderWithProviders(
      <TextField
        label="Rechercher une émission"
        hint="Titre ou artiste"
        placeholder="Ex. foi"
        icon="search"
        onChangeText={onChangeText}
        testID="field"
      />,
    );
    expect(screen.getByText('Rechercher une émission')).toBeTruthy();
    expect(screen.getByText('Titre ou artiste')).toBeTruthy();
    const input = screen.getByTestId('field');
    expect(input).toHaveProp('accessibilityLabel', 'Rechercher une émission, Titre ou artiste');
    await fireEvent.changeText(input, 'prière');
    expect(onChangeText).toHaveBeenCalledWith('prière');
    expect(flatStyle(input).minHeight).toBeGreaterThanOrEqual(46);
  });

  it('affiche l’erreur et l’annonce dans le libellé accessible', async () => {
    await renderWithProviders(
      <TextField label="Ville" error="Ville introuvable" testID="field" />,
    );
    const error = screen.getByText('Ville introuvable');
    expect(error).toHaveProp('accessibilityLiveRegion', 'polite');
    expect(screen.getByTestId('field')).toHaveProp(
      'accessibilityLabel',
      'Ville, Ville introuvable',
    );
    expect(screen.queryByText('Titre ou artiste')).toBeNull();
  });

  it('adapte le sens de saisie à l’arabe', async () => {
    await AsyncStorage.clear();
    await seedSettings(AR_SETTINGS);
    await renderWithProviders(<TextField label="البحث" testID="field" />);
    await waitFor(() => {
      const style = flatStyle(screen.getByTestId('field'));
      expect(style.textAlign).toBe('right');
      expect(style.writingDirection).toBe('rtl');
    });
  });
});

describe('AppTabBar — 5 onglets, sélection et navigation', () => {
  function makeProps(
    activeIndex = 0,
    navigateToTab: (routeKey: string) => void = jest.fn(),
  ): BottomTabBarProps {
    const routes = [
      { key: 'direct-key', name: 'direct' },
      { key: 'emissions-key', name: 'emissions' },
      { key: 'priere-key', name: 'priere' },
      { key: 'qibla-key', name: 'qibla' },
      { key: 'plus-key', name: 'plus' },
    ];
    return {
      state: { index: activeIndex, routes },
      descriptors: {},
      emitter: { on: jest.fn(), off: jest.fn(), emit: jest.fn() },
      navigateToTab,
      insets: { top: 0, bottom: 0, left: 0, right: 0 },
    } as unknown as BottomTabBarProps;
  }

  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('rend les 5 onglets avec libellés français et onglet actif sélectionné', async () => {
    await seedSettings(FR_SETTINGS);
    const navigateToTab = jest.fn();
    await renderWithProviders(<AppTabBar {...makeProps(0, navigateToTab)} />);
    await waitFor(() => expect(screen.getByTestId('tab-direct')).toBeTruthy());
    for (const key of ['direct', 'emissions', 'priere', 'qibla', 'plus']) {
      expect(screen.getByTestId(`tab-${key}`)).toHaveProp('accessibilityRole', 'tab');
    }
    expect(screen.getByTestId('tab-direct')).toHaveProp('accessibilityState', { selected: true });
    expect(screen.getByTestId('tab-plus')).toHaveProp('accessibilityState', { selected: false });
    expect(screen.getByTestId('tab-plus')).toHaveProp('accessibilityLabel', 'Plus');
    await fireEvent.press(screen.getByTestId('tab-plus'));
    expect(navigateToTab).toHaveBeenCalledWith('plus-key');
    expect(flatStyle(screen.getByTestId('tab-direct')).minHeight).toBe(64);
  });

  it('affiche les libellés arabes selon la langue active', async () => {
    await seedSettings(AR_SETTINGS);
    const expected = translate('ar', 'tabs.emissions');
    await renderWithProviders(<AppTabBar {...makeProps(1)} />);
    await waitFor(() =>
      expect(screen.getByTestId('tab-emissions')).toHaveProp('accessibilityLabel', expected),
    );
    expect(screen.getByTestId('tab-emissions')).toHaveProp('accessibilityState', { selected: true });
    expect(screen.getByText(expected)).toBeTruthy();
  });
});
