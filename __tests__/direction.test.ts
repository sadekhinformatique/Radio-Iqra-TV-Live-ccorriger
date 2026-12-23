import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { reloadAppAsync } from 'expo';
import { DevSettings, I18nManager } from 'react-native';

import {
  applyDirectionOnBoot,
  applyLanguageDirection,
  isRtlLanguage,
  needsDirectionReload,
} from '@/i18n/direction';

jest.mock('expo', () => ({
  reloadAppAsync: jest.fn(() => Promise.resolve()),
}));

const reloadMock = reloadAppAsync as jest.MockedFunction<typeof reloadAppAsync>;

describe('direction RTL et rechargement contrôlé', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    reloadMock.mockReset();
    reloadMock.mockResolvedValue(undefined);
    jest.restoreAllMocks();
  });

  it('associe l’arabe au sens RTL et le français au sens LTR', () => {
    expect(isRtlLanguage('ar')).toBe(true);
    expect(isRtlLanguage('fr')).toBe(false);
  });

  it('ne recharge que si le sens natif diffère de la langue', () => {
    expect(needsDirectionReload('ar', false)).toBe(true);
    expect(needsDirectionReload('ar', true)).toBe(false);
    expect(needsDirectionReload('fr', true)).toBe(true);
    expect(needsDirectionReload('fr', false)).toBe(false);
  });

  it('ne touche à rien quand le sens correspond déjà', async () => {
    expect(await applyLanguageDirection('fr', false)).toBe('unchanged');
    expect(await applyLanguageDirection('ar', true)).toBe('unchanged');
    expect(reloadMock).not.toHaveBeenCalled();
  });

  it('force le sens puis recharge le bundle pour l’arabe', async () => {
    const allowSpy = jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => undefined);
    const forceSpy = jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => undefined);

    expect(await applyLanguageDirection('ar', false)).toBe('reloading');
    expect(allowSpy).toHaveBeenCalledWith(true);
    expect(forceSpy).toHaveBeenCalledWith(true);
    expect(reloadMock).toHaveBeenCalledWith('language-direction');
  });

  it('tente DevSettings.reload puis signale un échec si le rechargement est impossible', async () => {
    jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => undefined);
    jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => undefined);
    reloadMock.mockRejectedValueOnce(new Error('indisponible'));
    const devReload = jest.spyOn(DevSettings, 'reload').mockImplementation(() => undefined);

    expect(await applyLanguageDirection('fr', true)).toBe('reloading');
    expect(devReload).toHaveBeenCalledTimes(1);

    reloadMock.mockRejectedValueOnce(new Error('indisponible'));
    devReload.mockImplementationOnce(() => {
      throw new Error('impossible');
    });
    expect(await applyLanguageDirection('fr', true)).toBe('failed');
  });

  it('garde-fou au démarrage : une seule tentative par langue', async () => {
    jest.spyOn(I18nManager, 'allowRTL').mockImplementation(() => undefined);
    jest.spyOn(I18nManager, 'forceRTL').mockImplementation(() => undefined);

    expect(await applyDirectionOnBoot('ar')).toBe('reloading');
    expect(reloadMock).toHaveBeenCalledTimes(1);
    expect(await AsyncStorage.getItem('iqra.directionGuard.v1')).toBe('ar');

    reloadMock.mockClear();
    expect(await applyDirectionOnBoot('ar')).toBe('unchanged');
    expect(reloadMock).not.toHaveBeenCalled();
  });

  it('efface le garde-fou quand le sens correspond', async () => {
    await AsyncStorage.setItem('iqra.directionGuard.v1', 'fr');
    const removeSpy = jest.spyOn(AsyncStorage, 'removeItem');

    const result = await applyLanguageDirection('fr', false);
    expect(result).toBe('unchanged');
    expect(await applyDirectionOnBoot('fr')).toBe('unchanged');
    expect(removeSpy).toHaveBeenCalledWith('iqra.directionGuard.v1');
  });
});
