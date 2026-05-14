import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { addDays, parseISO, setHours, setMinutes, setSeconds } from 'date-fns';
import type { Subscription } from '@/types/subscription';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  if (!Device.isDevice) return false;
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  const next = await Notifications.requestPermissionsAsync();
  return next.granted;
}

export async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('billing-reminders', {
    name: 'แจ้งเตือนวันชำระ',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#0D9488',
  });
}

interface ScheduleArgs {
  subscription: Subscription;
  daysBefore?: number;
  hour?: number;
  minute?: number;
}

export async function scheduleBillingReminder({
  subscription,
  daysBefore = 3,
  hour = 9,
  minute = 0,
}: ScheduleArgs): Promise<string | null> {
  const granted = await requestPermissions();
  if (!granted) return null;

  const due = parseISO(subscription.nextBillingDate);
  let fire = addDays(due, -daysBefore);
  fire = setSeconds(setMinutes(setHours(fire, hour), minute), 0);

  if (fire.getTime() <= Date.now()) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: `เตือนชำระ ${subscription.name}`,
      body: `อีก ${daysBefore} วันจะถึงรอบบิล (${subscription.currency} ${subscription.amount.toLocaleString()})`,
      data: { subscriptionId: subscription.id },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fire },
  });
}

export async function cancelReminder(notificationId: string) {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function cancelAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
