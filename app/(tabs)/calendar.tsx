import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  parseISO,
  startOfMonth,
  startOfWeek,
  endOfWeek,
} from 'date-fns';
import { th } from 'date-fns/locale';
import { useAuth } from '@/hooks/useAuth';
import { useSubscriptions } from '@/hooks/useSubscriptions';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';

export default function CalendarScreen() {
  const { user } = useAuth();
  const { subscriptions } = useSubscriptions(user?.id ?? 'demo');
  const [cursor, setCursor] = useState(new Date());

  const days = useMemo(() => {
    const monthStart = startOfMonth(cursor);
    const monthEnd = endOfMonth(cursor);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [cursor]);

  const byDay = useMemo(() => {
    const map = new Map<string, typeof subscriptions>();
    for (const s of subscriptions) {
      const k = s.nextBillingDate;
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(s);
    }
    return map;
  }, [subscriptions]);

  const monthTotal = useMemo(() => {
    return subscriptions
      .filter(
        (s) =>
          parseISO(s.nextBillingDate) >= startOfMonth(cursor) &&
          parseISO(s.nextBillingDate) <= endOfMonth(cursor),
      )
      .reduce((sum, s) => sum + s.amount, 0);
  }, [subscriptions, cursor]);

  const todays = subscriptions.filter((s) =>
    isSameDay(parseISO(s.nextBillingDate), cursor),
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView>
        <View style={styles.header}>
          <Pressable onPress={() => setCursor(addMonths(cursor, -1))}>
            <Text style={styles.nav}>‹</Text>
          </Pressable>
          <Text style={styles.title}>
            {format(cursor, 'MMMM yyyy', { locale: th })}
          </Text>
          <Pressable onPress={() => setCursor(addMonths(cursor, 1))}>
            <Text style={styles.nav}>›</Text>
          </Pressable>
        </View>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>รวมทั้งเดือน</Text>
          <Text style={styles.totalAmount}>
            ฿{Math.round(monthTotal).toLocaleString('th-TH')}
          </Text>
        </View>

        <View style={styles.weekRow}>
          {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map((d) => (
            <Text key={d} style={styles.weekDay}>
              {d}
            </Text>
          ))}
        </View>

        <View style={styles.grid}>
          {days.map((d) => {
            const key = format(d, 'yyyy-MM-dd');
            const items = byDay.get(key) ?? [];
            const isCurrentMonth = d.getMonth() === cursor.getMonth();
            const isSelected = isSameDay(d, cursor);
            return (
              <Pressable
                key={key}
                style={styles.cell}
                onPress={() => setCursor(d)}
              >
                <View style={[styles.cellInner, isSelected && styles.cellSelected]}>
                  <Text
                    style={[
                      styles.cellNum,
                      !isCurrentMonth && styles.cellMuted,
                      isSelected && styles.cellNumSelected,
                    ]}
                  >
                    {d.getDate()}
                  </Text>
                  {items.length > 0 && (
                    <View style={styles.dots}>
                      {items.slice(0, 3).map((it) => (
                        <View key={it.id} style={[styles.dot, { backgroundColor: it.color }]} />
                      ))}
                    </View>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.sectionHeader}>
          {format(cursor, 'd MMM', { locale: th })} ({todays.length} รายการ)
        </Text>
        <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl }}>
          {todays.length === 0 ? (
            <Text style={styles.emptyText}>ไม่มีรายการที่ครบกำหนดในวันนี้</Text>
          ) : (
            todays.map((s) => <SubscriptionCard key={s.id} subscription={s} />)
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  title: { ...typography.h2, color: colors.text },
  nav: { fontSize: 28, color: colors.primary, paddingHorizontal: spacing.md },

  totalCard: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  totalLabel: { ...typography.small, color: colors.textMuted },
  totalAmount: { ...typography.h1, color: colors.text, marginTop: spacing.xs },

  weekRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
  },
  weekDay: {
    flex: 1,
    textAlign: 'center',
    ...typography.tiny,
    color: colors.textMuted,
    paddingVertical: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.md,
  },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 2 },
  cellInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    gap: 4,
  },
  cellSelected: { backgroundColor: colors.primarySoft },
  cellNum: { ...typography.body, color: colors.text },
  cellNumSelected: { color: colors.primaryDark, fontWeight: '700' },
  cellMuted: { color: colors.textFaint },
  dots: { flexDirection: 'row', gap: 2 },
  dot: { width: 5, height: 5, borderRadius: 3 },

  sectionHeader: {
    ...typography.h3,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  emptyText: { ...typography.body, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.lg },
});
