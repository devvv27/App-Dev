import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { AlertLevel } from './expenses';

const CHANNEL = 'budget';

// Show the alert even while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Asked when the user sets a budget, so the reason for the prompt is clear. */
export async function askToNotify() {
  // Android 13+ shows the permission prompt only after a channel exists.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Budget alerts',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  await Notifications.requestPermissionsAsync();
}

export async function notifyBudget(level: AlertLevel) {
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return; // The home screen still shows the warning.
  await Notifications.scheduleNotificationAsync({
    // No amounts here: notifications are visible on a locked phone.
    content: {
      title: level === 100 ? 'Budget reached' : 'Close to your budget',
      body: `You have used ${level === 100 ? 'all' : 'over 80%'} of this month's budget.`,
    },
    trigger: Platform.OS === 'android' ? { channelId: CHANNEL } : null,
  });
}
