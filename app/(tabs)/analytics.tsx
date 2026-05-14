import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/hooks/useAuth';
import { monthlyAmount, useSubscriptions, yearlyAmount } from '@/hooks/useSubscriptions';
import { CATEGORY_MAP } from '@/constants/subscriptions';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';
import type { CategoryKey, Subscription } from '@/types/subscription';

export default function AnalyticsScreen() {
  const { user } = useAuth();
  const { subscriptions, totals } = useSubscriptions(user?.id ?? 'demo');

  const byCategory = useMemo(() => {
    const map = new Map<CategoryKey, { total: number; items: Subscription[] }>();
    for (const s of subscriptions) {
      if (s.status !== 'active' && s.status !== 'trial') continue;
      const entry = map.get(s.category) ?? { total: 0, items: [] };
      entry.total += monthlyAmount(s);
      entry.items.push(s);
      map.set(s.category, entry);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1].total - a[1].total);
  }, [subscriptions]);

  const top3 = useMemo(
    () =>
      [...subscriptions]
        .filter((s) => s.status === 'active')
        .sort((a, b) => yearlyAmount(b) - yearlyAmount(a))
        .slice(0, 3),
    [subscriptions],
  );

  const max = byCategory[0]?.[1].total ?? 1;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Text style={styles.h1}>วิเคราะห์ค่าใช้จ่าย</Text>

        <View style={styles.row}>
          <StatCard label="รายเดือน" value={`฿${Math.round(totals.monthly).toLocaleString('th-TH')}`} />
          <StatCard label="รายปี" value={`฿${Math.round(totals.yearly).toLocaleString('th-TH')}`} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>สัดส่วนตามหมวดหมู่</Text>
          {byCategory.length === 0 ? (
            <Text style={styles.empty}>ยังไม่มีข้อมูล</Text>
          ) : (
            <View style={{ gap: spacing.md, marginTop: spacing.md }}>
              {byCategory.map(([key, entry]) => {
                const meta = CATEGORY_MAP[key];
                const pct = (entry.total / max) * 100;
                return (
                  <View key={key}>
                    <View style={styles.barRow}>
                      <Text style={styles.barLabel}>
                        {meta.emoji} {meta.labelTh}
                      </Text>
                      <Text style={styles.barAmount}>
                        ฿{Math.round(entry.total).toLocaleString('th-TH')}
                      </Text>
                    </View>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${pct}%`, backgroundColor: meta.color },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Top 3 ค่าใช้จ่ายต่อปี</Text>
          {top3.length === 0 ? (
            <Text style={styles.empty}>ยังไม่มีข้อมูล</Text>
          ) : (
            <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
              {top3.map((s, i) => (
                <View key={s.id} style={styles.topRow}>
                  <Text style={styles.topRank}>{i + 1}</Text>
                  <View style={[styles.topDot, { backgroundColor: s.color }]} />
                  <Text style={styles.topName}>{s.name}</Text>
                  <Text style={styles.topAmount}>
                    ฿{Math.round(yearlyAmount(s)).toLocaleString('th-TH')}/ปี
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={[styles.card, { flex: 1 }]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  h1: { ...typography.h1, color: colors.text },
  row: { flexDirection: 'row', gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  cardTitle: { ...typography.h3, color: colors.text },
  empty: { ...typography.body, color: colors.textMuted, paddingVertical: spacing.md, textAlign: 'center' },
  statLabel: { ...typography.tiny, color: colors.textMuted, textTransform: 'uppercase' },
  statValue: { ...typography.h2, color: colors.text, marginTop: spacing.xs },

  barRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  barLabel: { ...typography.body, color: colors.text },
  barAmount: { ...typography.bodyStrong, color: colors.text },
  barTrack: { height: 8, backgroundColor: colors.surfaceAlt, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },

  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  topRank: {
    width: 24,
    height: 24,
    textAlign: 'center',
    lineHeight: 24,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  topDot: { width: 8, height: 8, borderRadius: 4 },
  topName: { ...typography.body, color: colors.text, flex: 1 },
  topAmount: { ...typography.bodyStrong, color: colors.text },
});
