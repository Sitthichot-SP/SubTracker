import type { CategoryKey } from '@/types/subscription';

export interface CategoryMeta {
  key: CategoryKey;
  labelTh: string;
  color: string;
  emoji: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { key: 'entertainment', labelTh: 'บันเทิง', color: '#EF4444', emoji: '🎬' },
  { key: 'music', labelTh: 'เพลง', color: '#A855F7', emoji: '🎵' },
  { key: 'ai', labelTh: 'AI', color: '#0EA5E9', emoji: '🤖' },
  { key: 'productivity', labelTh: 'การทำงาน', color: '#0D9488', emoji: '💼' },
  { key: 'cloud', labelTh: 'คลาวด์', color: '#3B82F6', emoji: '☁️' },
  { key: 'shopping', labelTh: 'ช้อปปิ้ง', color: '#F97316', emoji: '🛒' },
  { key: 'fitness', labelTh: 'สุขภาพ', color: '#10B981', emoji: '💪' },
  { key: 'news', labelTh: 'ข่าว', color: '#6366F1', emoji: '📰' },
  { key: 'education', labelTh: 'การศึกษา', color: '#F59E0B', emoji: '📚' },
  { key: 'gaming', labelTh: 'เกม', color: '#EC4899', emoji: '🎮' },
  { key: 'other', labelTh: 'อื่นๆ', color: '#64748B', emoji: '📦' },
];

export const CATEGORY_MAP: Record<CategoryKey, CategoryMeta> = CATEGORIES.reduce(
  (acc, cat) => ({ ...acc, [cat.key]: cat }),
  {} as Record<CategoryKey, CategoryMeta>,
);

export interface PresetService {
  name: string;
  defaultAmount: number;
  category: CategoryKey;
  color: string;
  icon: string;
}

export const PRESET_SERVICES: PresetService[] = [
  { name: 'Netflix', defaultAmount: 419, category: 'entertainment', color: '#E50914', icon: '🎬' },
  { name: 'Disney+ Hotstar', defaultAmount: 99, category: 'entertainment', color: '#113CCF', icon: '🎬' },
  { name: 'YouTube Premium', defaultAmount: 159, category: 'entertainment', color: '#FF0000', icon: '▶️' },
  { name: 'Spotify', defaultAmount: 169, category: 'music', color: '#1DB954', icon: '🎵' },
  { name: 'Apple Music', defaultAmount: 149, category: 'music', color: '#FA243C', icon: '🎵' },
  { name: 'ChatGPT Plus', defaultAmount: 690, category: 'ai', color: '#10A37F', icon: '🤖' },
  { name: 'Claude Pro', defaultAmount: 690, category: 'ai', color: '#D97706', icon: '🤖' },
  { name: 'iCloud+', defaultAmount: 35, category: 'cloud', color: '#0EA5E9', icon: '☁️' },
  { name: 'Google One', defaultAmount: 70, category: 'cloud', color: '#4285F4', icon: '☁️' },
  { name: 'Adobe Creative Cloud', defaultAmount: 1815, category: 'productivity', color: '#FF0000', icon: '🎨' },
  { name: 'Microsoft 365', defaultAmount: 219, category: 'productivity', color: '#0078D4', icon: '💼' },
  { name: 'Notion', defaultAmount: 320, category: 'productivity', color: '#0F172A', icon: '📝' },
  { name: 'Figma', defaultAmount: 540, category: 'productivity', color: '#F24E1E', icon: '🎨' },
  { name: 'Amazon Prime', defaultAmount: 199, category: 'shopping', color: '#FF9900', icon: '📦' },
  { name: 'Shopee Premium', defaultAmount: 99, category: 'shopping', color: '#EE4D2D', icon: '🛒' },
];

export const CURRENCIES = [
  { code: 'THB', symbol: '฿', name: 'บาท' },
  { code: 'USD', symbol: '$', name: 'ดอลลาร์สหรัฐ' },
  { code: 'JPY', symbol: '¥', name: 'เยน' },
  { code: 'EUR', symbol: '€', name: 'ยูโร' },
];

export const FREE_TIER_LIMIT = 5;

export const PREMIUM_PLANS = {
  monthly: { price: 99, period: 'เดือน' as const, productId: 'subtracker_premium_monthly' },
  yearly: { price: 799, period: 'ปี' as const, productId: 'subtracker_premium_yearly' },
};
