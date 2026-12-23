import { Alert, Platform } from 'react-native';

export interface ConfirmActionOptions {
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
}

/**
 * Confirmation d'une action destructive sur toutes les plateformes.
 * `Alert.alert` est un no-op sur le web (react-native-web) : on utilise
 * `window.confirm` pour ne jamais laisser un bouton sans effet.
 */
export function confirmAction(
  options: ConfirmActionOptions,
  platform: string = Platform.OS,
): void {
  const { title, message, confirmLabel, cancelLabel, destructive = false, onConfirm } = options;

  if (platform === 'web') {
    const text = message ? `${title}\n\n${message}` : title;
    const webConfirm = (globalThis as { confirm?: (value?: string) => boolean }).confirm;
    if (typeof webConfirm === 'function' && webConfirm(text)) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: cancelLabel, style: 'cancel' },
    {
      text: confirmLabel,
      style: destructive ? 'destructive' : 'default',
      onPress: onConfirm,
    },
  ]);
}
