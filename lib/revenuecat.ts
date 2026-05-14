import { Platform } from 'react-native';
import Purchases, { LOG_LEVEL, type CustomerInfo } from 'react-native-purchases';

const IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';
const ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '';

export const PREMIUM_ENTITLEMENT_ID = 'premium';

let initialized = false;

export async function initRevenueCat(userId?: string | null) {
  if (initialized) return;
  const apiKey = Platform.select({ ios: IOS_KEY, android: ANDROID_KEY }) ?? '';
  if (!apiKey) {
    if (__DEV__) console.warn('[revenuecat] API key missing — paywall will be disabled.');
    return;
  }
  if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.WARN);
  await Purchases.configure({ apiKey, appUserID: userId ?? undefined });
  initialized = true;
}

export async function identifyUser(userId: string) {
  if (!initialized) return;
  await Purchases.logIn(userId);
}

export async function getCustomerInfo(): Promise<CustomerInfo | null> {
  if (!initialized) return null;
  try {
    return await Purchases.getCustomerInfo();
  } catch (err) {
    if (__DEV__) console.warn('[revenuecat] getCustomerInfo failed', err);
    return null;
  }
}

export function isPremium(info: CustomerInfo | null): boolean {
  if (!info) return false;
  return info.entitlements.active[PREMIUM_ENTITLEMENT_ID]?.isActive ?? false;
}
