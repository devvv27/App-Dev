import { Alert, Platform } from 'react-native';

export function confirm(title: string, action: string, onYes: () => void) {
  // React Native's Alert does nothing in a browser.
  if (Platform.OS === 'web') {
    if (window.confirm(title)) onYes();
    return;
  }
  Alert.alert(title, undefined, [
    { text: 'Cancel', style: 'cancel' },
    { text: action, style: 'destructive', onPress: onYes },
  ]);
}
