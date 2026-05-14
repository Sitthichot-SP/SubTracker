import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { differenceInCalendarDays, parseISO } from 'date-fns';
import { useAuth } from '@/hooks/useAuth';
import { useSubscriptions } from '@/hooks/useSubscriptions';
import { usePremium } from '@/hooks/usePremium';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';
import { PaywallModal } from '@/components/ui/PaywallModal';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';
import { FREE_TIER_LIMIT } from '@/constants/subscriptions';
import type { SortKey, Subscription } from '@/types/subscription';

const SORT_OPTIONS: Array<{ key: SortKey; label: string }> = [
  { key: 'billingDate', label: 'วันชำระ' },
  { key: 'priceHigh', label: 'ราคาสูง→ต่ำ' },
  { key: 'priceLow', label: 'ราคาต่ำ→สูง' },
  { key: 'newest', label: 'เพิ่มล่าสุด' },
  { key: 'name', label: 'ชื่อ' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { subscriptions, totals, loading, reload, sortBy } = useSubscriptions(user?.id ?? 'demo');
  const premium = usePremium(subscriptions.length);
  const [sort, setSort] = useState<SortKey>('billingDate');
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [purchasing, setPurchasing] = useState(false);

  const sorted = useMemo(() => sortBy(sort, subscriptions), [sort, sortBy, subscriptions]);
  const nextUp = useMemo(() => findNextUp(subscriptions), [subscriptions]);

  const handleAdd = () => {
    if (premium.overLimit) {
      setPaywallOpen(true);
      return;
    }
    router.push('/subscription/add');
  };

  const handlePurchase = async (productId: string) => {
    setPurchasing(true);
    try {
      const ok = await premium.purchase(productId);
      if (ok) setPaywallOpen(false);
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.greeting}>สวัสดี{user?.email ? ` ${user.email.split('@')[0]}` : ''} 👋</Text>
              <Pressable
                onPress={() => router.push('/subscription/diagnose')}
                style={styles.diagnoseBtn}
              >
                <Text style={styles.diagnoseBtnText}>วินิจฉัย</Text>
              </Pressable>
            </View>

            <SummaryCard
              monthly={totals.monthly}
              yearly={totals.yearly}
              count={totals.count}
              nextUp={nextUp}
            />

            {!premium.premium && (
              <View style={styles.quota}>
                <Text style={styles.quotaText}>
                  ใช้ไป {totals.count} / {FREE_TIER_LIMIT} (แผนฟรี)
                </Text>
                <Pressable onPress={() => setPaywallOpen(true)}>
                  <Text style={styles.quotaLink}>อัปเกรด →</Text>
                </Pressable>
              </View>
            )}

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sortRow}
            >
              {SORT_OPTIONS.map((o) => (
                <Pressable
                  key={o.key}
                  onPress={() => setSort(o.key)}
                  style={[styles.sortChip, sort === o.key && styles.sortChipActive]}
                >
                  <Text
                    style={[styles.sortChipText, sort === o.key && styles.sortChipTextActive]}
                  >
                    {o.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={styles.sectionHeader}>สมาชิกที่ใช้งาน</Text>
          </View>
        }
        data={sorted}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.md }}>
            <SubscriptionCard
              subscription={item}
              onPress={(s) => router.push(`/subscription/${s.id}`)}
            />
          </View>
        )}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>ยังไม่มีสมาชิก</Text>
              <Text style={styles.emptySub}>เริ่มเพิ่มบริการที่คุณสมัครอยู่</Text>
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.primary} />
        }
        contentContainerStyle={{ paddingBottom: 120 }}
      />

      <Pressable style={styles.fab} onPress={handleAdd}>
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>

      <PaywallModal
        visible={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        onPurchase={handlePurchase}
        onRestore={() => premium.restore()}
        busy={purchasing}
      />
    </SafeAreaView>
  );
}

function findNextUp(subs: Subscription[]): { sub: Subscription; days: number } | null {
  const active = subs.filter((s) => s.status === 'active' || s.status === 'trial');
  if (active.length === 0) return null;
  const today = new Date();
  const sorted = [...active].sort((a, b) =>
    a.nextBillingDate.localeCompare(b.nextBillingDate),
  );
  const next = sorted.find((s) => parseISO(s.nextBillingDate) >= today) ?? sorted[0];
  return { sub: next, days: differenceInCalendarDays(parseISO(next.nextBillingDate), today) };
}

function SummaryCard({
  monthly,
  yearly,
  count,
  nextUp,
}: {
  monthly: number;
  yearly: number;
  count: number;
  nextUp: { sub: Subscription; days: number } | null;
}) {
  return (
    <View style={styles.summary}>
      <Text style={styles.summaryLabel}>ยอดสมาชิกรายเดือนทั้งหมด</Text>
      <Text style={styles.summaryAmount}>
        ฿{Math.round(monthly).toLocaleString('th-TH')}
      </Text>

      <View style={styles.summaryRow}>
        <SummaryCell label="ต่อปี" value={`฿${Math.round(yearly).toLocaleString('th-TH')}`} />
        <SummaryCell label="จำนวน" value={`${count} รายการ`} />
      </View>

      {nextUp && (
        <View style={styles.nextUp}>
          <Text style={styles.nextUpLabel}>รอบบิลถัดไป</Text>
          <Text style={styles.nextUpText}>
            {nextUp.sub.name} ·{' '}
            {nextUp.days <= 0 ? 'วันนี้' : `อีก ${nextUp.days} วัน`}
          </Text>
        </View>
      )}
    </View>
  );
}

function SummaryCell({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryCell}>
      <Text style={styles.summaryCellLabel}>{label}</Text>
      <Text style={styles.summaryCellValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  greeting: { ...typography.h3, color: colors.text },
  diagnoseBtn: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  diagnoseBtnText: { ...typography.small, color: colors.primaryDark, fontWeight: '700' },

  summary: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
    ...shadow.card,
  },
  summaryLabel: { ...typography.small, color: colors.textMuted },
  summaryAmount: { ...typography.display, color: colors.text },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  summaryCell: { flex: 1 },
  summaryCellLabel: { ...typography.tiny, color: colors.textMuted, textTransform: 'uppercase' },
  summaryCellValue: { ...typography.bodyStrong, color: colors.text, marginTop: 2 },

  nextUp: {
    marginTop: spacing.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  nextUpLabel: { ...typography.tiny, color: colors.primaryDark, textTransform: 'uppercase' },
  nextUpText: { ...typography.bodyStrong, color: colors.primaryDark, marginTop: 2 },

  quota: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.warning + '15',
    borderRadius: radius.md,
  },
  quotaText: { ...typography.small, color: colors.text },
  quotaLink: { ...typography.bodyStrong, color: colors.primary },

  sortRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  sortChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sortChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  sortChipText: { ...typography.small, color: colors.text },
  sortChipTextActive: { color: colors.white, fontWeight: '600' },

  sectionHeader: {
    ...typography.h3,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },

  empty: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: { ...typography.h2, color: colors.text },
  emptySub: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm },

  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.raised,
  },
  fabIcon: { color: colors.white, fontSize: 32, lineHeight: 34, fontWeight: '300' },
});
