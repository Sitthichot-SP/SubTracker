import { useCallback, useEffect, useState } from 'react';
import Purchases, { type PurchasesOffering } from 'react-native-purchases';
import { getCustomerInfo, isPremium, PREMIUM_ENTITLEMENT_ID } from '@/lib/revenuecat';
import { FREE_TIER_LIMIT } from '@/constants/subscriptions';

export function usePremium(subscriptionCount: number) {
  const [premium, setPremium] = useState(false);
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const info = await getCustomerInfo();
      setPremium(isPremium(info));
      try {
        const offerings = await Purchases.getOfferings();
        setOffering(offerings.current ?? null);
      } catch {
        setOffering(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const purchase = useCallback(
    async (productId: string) => {
      if (!offering) return false;
      const pkg = offering.availablePackages.find((p) => p.product.identifier === productId);
      if (!pkg) return false;
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      const ok = customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID]?.isActive ?? false;
      setPremium(ok);
      return ok;
    },
    [offering],
  );

  const restore = useCallback(async () => {
    const info = await Purchases.restorePurchases();
    const ok = info.entitlements.active[PREMIUM_ENTITLEMENT_ID]?.isActive ?? false;
    setPremium(ok);
    return ok;
  }, []);

  const overLimit = !premium && subscriptionCount >= FREE_TIER_LIMIT;
  const remaining = premium ? Infinity : Math.max(0, FREE_TIER_LIMIT - subscriptionCount);

  return { premium, offering, loading, refresh, purchase, restore, overLimit, remaining };
}
