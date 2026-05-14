import { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDays, addMonths, format } from 'date-fns';
import type {
  BillingCycle,
  SortKey,
  Subscription,
  SubscriptionInput,
} from '@/types/subscription';

const STORAGE_KEY = 'subtracker:subscriptions';

let idCounter = Date.now();
const newId = () => `local-${++idCounter}`;

export function monthlyAmount(s: Pick<Subscription, 'amount' | 'billingCycle'>): number {
  switch (s.billingCycle) {
    case 'weekly':    return s.amount * 4.345;
    case 'monthly':   return s.amount;
    case 'quarterly': return s.amount / 3;
    case 'yearly':    return s.amount / 12;
  }
}

export function yearlyAmount(s: Pick<Subscription, 'amount' | 'billingCycle'>): number {
  return monthlyAmount(s) * 12;
}

async function loadFromStorage(): Promise<Subscription[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Subscription[]) : [];
  } catch {
    return [];
  }
}

async function saveToStorage(subs: Subscription[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(subs));
}

export function useSubscriptions(_userId?: string | null) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSubscriptions(await loadFromStorage());
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const persist = useCallback(async (next: Subscription[]) => {
    setSubscriptions(next);
    await saveToStorage(next);
  }, []);

  const create = useCallback(
    async (input: SubscriptionInput): Promise<Subscription> => {
      const now = new Date().toISOString();
      const sub: Subscription = {
        id: newId(),
        userId: 'local',
        name: input.name,
        amount: input.amount,
        currency: input.currency,
        billingCycle: input.billingCycle,
        nextBillingDate: input.nextBillingDate,
        startDate: input.startDate,
        category: input.category,
        color: input.color ?? '#0D9488',
        icon: input.icon ?? null,
        notes: input.notes ?? null,
        status: input.status ?? 'active',
        trialEndDate: input.trialEndDate ?? null,
        reminderDaysBefore: input.reminderDaysBefore ?? 3,
        createdAt: now,
        updatedAt: now,
      };
      await persist([...subscriptions, sub]);
      return sub;
    },
    [subscriptions, persist],
  );

  const update = useCallback(
    async (id: string, patch: Partial<SubscriptionInput>) => {
      const next = subscriptions.map((s: Subscription) =>
        s.id === id ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s,
      );
      await persist(next);
    },
    [subscriptions, persist],
  );

  const remove = useCallback(
    async (id: string) => {
      await persist(subscriptions.filter((s: Subscription) => s.id !== id));
    },
    [subscriptions, persist],
  );

  const totals = useMemo(() => {
    const active = subscriptions.filter((s: Subscription) => s.status === 'active' || s.status === 'trial');
    const monthly = active.reduce((sum: number, s: Subscription) => sum + monthlyAmount(s), 0);
    return { monthly, yearly: monthly * 12, count: active.length };
  }, [subscriptions]);

  const sortBy = useCallback(
    (key: SortKey, list: Subscription[] = subscriptions): Subscription[] => {
      const arr = [...list];
      switch (key) {
        case 'priceHigh':   arr.sort((a, b) => monthlyAmount(b) - monthlyAmount(a)); break;
        case 'priceLow':    arr.sort((a, b) => monthlyAmount(a) - monthlyAmount(b)); break;
        case 'newest':      arr.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)); break;
        case 'name':        arr.sort((a, b) => a.name.localeCompare(b.name, 'th')); break;
        case 'billingDate':
        default:            arr.sort((a, b) => (a.nextBillingDate < b.nextBillingDate ? -1 : 1));
      }
      return arr;
    },
    [subscriptions],
  );

  return { subscriptions, loading, error, totals, reload: load, create, update, remove, sortBy };
}

export function advanceBillingDate(date: string, cycle: BillingCycle): string {
  const d = new Date(date);
  switch (cycle) {
    case 'weekly':    return format(addDays(d, 7), 'yyyy-MM-dd');
    case 'monthly':   return format(addMonths(d, 1), 'yyyy-MM-dd');
    case 'quarterly': return format(addMonths(d, 3), 'yyyy-MM-dd');
    case 'yearly':    return format(addMonths(d, 12), 'yyyy-MM-dd');
  }
}
