export type BillingCycle = 'monthly' | 'yearly' | 'weekly' | 'quarterly';

export type SubscriptionStatus = 'active' | 'paused' | 'canceled' | 'trial';

export type CategoryKey =
  | 'entertainment'
  | 'productivity'
  | 'ai'
  | 'music'
  | 'cloud'
  | 'shopping'
  | 'fitness'
  | 'news'
  | 'education'
  | 'gaming'
  | 'other';

export interface Subscription {
  id: string;
  userId: string;
  name: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  nextBillingDate: string;
  startDate: string;
  category: CategoryKey;
  color: string;
  icon: string | null;
  notes: string | null;
  status: SubscriptionStatus;
  trialEndDate: string | null;
  reminderDaysBefore: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionInput {
  name: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  nextBillingDate: string;
  startDate: string;
  category: CategoryKey;
  color?: string;
  icon?: string | null;
  notes?: string | null;
  status?: SubscriptionStatus;
  trialEndDate?: string | null;
  reminderDaysBefore?: number;
}

export type SortKey = 'billingDate' | 'priceHigh' | 'priceLow' | 'newest' | 'name';

export interface UsageRating {
  subscriptionId: string;
  rating: 'unused' | 'fair' | 'used';
  ratedAt: string;
}
