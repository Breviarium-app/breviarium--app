import {Alert, Platform} from 'react-native';

interface Options {
  title: string;
  message?: string;
  cancel: string;
  confirm: string;
}

/** Asks before a destructive action. Resolves true when confirmed. */
export function confirmDestructive({title, message, cancel, confirm}: Options): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(message ? `${title}\n\n${message}` : title));
  return new Promise(resolve => {
    Alert.alert(
      title,
      message,
      [
        {text: cancel, style: 'cancel', onPress: () => resolve(false)},
        {text: confirm, style: 'destructive', onPress: () => resolve(true)},
      ],
      {cancelable: true, onDismiss: () => resolve(false)},
    );
  });
}
