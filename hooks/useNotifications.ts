import { useCallback, useEffect, useState } from 'react';
import * as Notifications from 'expo-notifications';
import {
  ensureAndroidChannel,
  requestPermissions,
  scheduleBillingReminder,
  cancelAllReminders,
} from '@/lib/notifications';
import type { Subscription } from '@/types/subscription';

export function useNotifications() {
  const [granted, setGranted] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      await ensureAndroidChannel();
      const status = await Notifications.getPermissionsAsync();
      setGranted(status.granted);
    })();
  }, []);

  const requestAccess = useCallback(async () => {
    const ok = await requestPermissions();
    setGranted(ok);
    return ok;
  }, []);

  const scheduleAll = useCallback(async (subs: Subscription[], daysBefore = 3, hour = 9) => {
    await cancelAllReminders();
    const ids: Array<string | null> = [];
    for (const s of subs) {
      if (s.status !== 'active') continue;
      ids.push(await scheduleBillingReminder({ subscription: s, daysBefore, hour }));
    }
    return ids.filter(Boolean) as string[];
  }, []);

  return { granted, requestAccess, scheduleAll };
}
