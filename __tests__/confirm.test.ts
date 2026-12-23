import { describe, expect, it, jest } from '@jest/globals';
import { Alert } from 'react-native';

import { confirmAction } from '@/utils/confirm';

describe('confirmation d’action', () => {
  it('utilise window.confirm sur le web', () => {
    const onConfirm = jest.fn();
    const webConfirm = jest.fn((_value?: string) => true);
    (globalThis as unknown as { confirm: (value?: string) => boolean }).confirm = webConfirm;

    confirmAction(
      {
        title: 'Supprimer ?',
        message: 'Cette action est définitive.',
        confirmLabel: 'Supprimer',
        cancelLabel: 'Annuler',
        destructive: true,
        onConfirm,
      },
      'web',
    );

    expect(webConfirm).toHaveBeenCalledWith('Supprimer ?\n\nCette action est définitive.');
    expect(onConfirm).toHaveBeenCalledTimes(1);

    webConfirm.mockReturnValueOnce(false);
    confirmAction(
      {
        title: 'Supprimer ?',
        confirmLabel: 'Supprimer',
        cancelLabel: 'Annuler',
        onConfirm,
      },
      'web',
    );
    expect(onConfirm).toHaveBeenCalledTimes(1);

    delete (globalThis as { confirm?: () => boolean }).confirm;
  });

  it('utilise Alert sur natif et n’appelle l’action qu’à la confirmation', () => {
    const onConfirm = jest.fn();
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);

    confirmAction(
      {
        title: 'Supprimer ?',
        message: 'Définitif.',
        confirmLabel: 'Supprimer',
        cancelLabel: 'Annuler',
        destructive: true,
        onConfirm,
      },
      'android',
    );

    expect(alertSpy).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    const buttons = alertSpy.mock.calls[0]?.[2];
    const confirm = buttons?.find((button) => button.style !== 'cancel');
    confirm?.onPress?.();
    expect(onConfirm).toHaveBeenCalledTimes(1);
    alertSpy.mockRestore();
  });
});
