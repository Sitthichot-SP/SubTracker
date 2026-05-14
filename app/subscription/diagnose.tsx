import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/hooks/useAuth';
import { monthlyAmount, useSubscriptions, yearlyAmount } from '@/hooks/useSubscriptions';
import { Button } from '@/components/ui/Button';
import { CATEGORY_MAP } from '@/constants/subscriptions';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';
import type { Subscription, UsageRating } from '@/types/subscription';

type Rating = UsageRating['rating'];

const RATING_OPTIONS: Array<{
  key: Rating;
  emoji: string;
  label: string;
  hint: string;
  color: string;
}> = [
  { key: 'unused', emoji: '😴', label: 'ไม่ใช้', hint: 'แนะนำให้ยกเลิก', color: colors.danger },
  { key: 'fair', emoji: '😐', label: 'พอใช้', hint: 'พิจารณาดู', color: colors.warning },
  { key: 'used', emoji: '👍', label: 'ใช้บ่อย', hint: 'เก็บไว้', color: colors.success },
];

export default function DiagnoseScreen() {
  const { user } = useAuth();
  const { subscriptions, remove } = useSubscriptions(user?.id ?? 'demo');

  const queue = useMemo(
    () => subscriptions.filter((s) => s.status === 'active' || s.status === 'trial'),
    [subscriptions],
  );

  const [index, setIndex] = useState(0);
  const [ratings, setRatings] = useState<Record<string, Rating>>({});
  const [done, setDone] = useState(false);

  const current = queue[index];
  const total = queue.length;
  const progress = total === 0 ? 0 : ((index + (done ? 1 : 0)) / total) * 100;

  if (total === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>ไม่มีสมาชิกให้วินิจฉัย</Text>
          <Text style={styles.emptySub}>เพิ่มสมาชิกก่อน แล้วกลับมาตรวจสอบอีกครั้ง</Text>
          <View style={{ height: spacing.xl }} />
          <Button title="กลับหน้าหลัก" onPress={() => router.back()} variant="secondary" />
        </View>
      </SafeAreaView>
    );
  }

  if (done) {
    return <Summary subscriptions={queue} ratings={ratings} onRemove={remove} />;
  }

  const pick = (rating: Rating) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRatings((curr) => ({ ...curr, [current.id]: rating }));
    if (index + 1 >= total) {
      setDone(true);
    } else {
      setIndex(index + 1);
    }
  };

  const meta = CATEGORY_MAP[current.category];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.header}>
        <Text style={styles.progressLabel}>
          {index + 1} / {total}
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      <View style={styles.card}>
        <View style={[styles.serviceIcon, { backgroundColor: current.color }]}>
          <Text style={styles.serviceIconText}>{current.icon ?? current.name[0]}</Text>
        </View>

        <Text style={styles.serviceName}>{current.name}</Text>
        <Text style={styles.serviceMeta}>
          {meta.emoji} {meta.labelTh}
        </Text>
        <Text style={styles.servicePrice}>
          ฿{Math.round(monthlyAmount(current)).toLocaleString('th-TH')} / เดือน
        </Text>
        <Text style={styles.servicePriceYear}>
          (฿{Math.round(yearlyAmount(current)).toLocaleString('th-TH')} ต่อปี)
        </Text>
      </View>

      <Text style={styles.question}>เดือนที่ผ่านมาใช้บ่อยแค่ไหน?</Text>

      <View style={styles.options}>
        {RATING_OPTIONS.map((o) => (
          <Pressable key={o.key} style={styles.option} onPress={() => pick(o.key)}>
            <Text style={styles.optionEmoji}>{o.emoji}</Text>
            <Text style={styles.optionLabel}>{o.label}</Text>
            <Text style={[styles.optionHint, { color: o.color }]}>{o.hint}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.footer}>
        {index > 0 && (
          <Pressable onPress={() => setIndex(index - 1)}>
            <Text style={styles.back}>← ย้อนกลับ</Text>
          </Pressable>
        )}
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => pick('fair')}>
          <Text style={styles.skip}>ข้าม</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Summary({
  subscriptions,
  ratings,
  onRemove,
}: {
  subscriptions: Subscription[];
  ratings: Record<string, Rating>;
  onRemove: (id: string) => Promise<void>;
}) {
  const grouped = useMemo(() => {
    const cancel: Subscription[] = [];
    const review: Subscription[] = [];
    const keep: Subscription[] = [];
    for (const s of subscriptions) {
      const r = ratings[s.id];
      if (r === 'unused') cancel.push(s);
      else if (r === 'fair') review.push(s);
      else keep.push(s);
    }
    return { cancel, review, keep };
  }, [subscriptions, ratings]);

  const potentialMonthly = grouped.cancel.reduce((sum, s) => sum + monthlyAmount(s), 0);
  const potentialYearly = potentialMonthly * 12;

  const handleCancelOne = (s: Subscription) => {
    Alert.alert('ยกเลิกสมาชิก', `ลบ "${s.name}" ออกจากรายการ?`, [
      { text: 'ยกเลิก', style: 'cancel' },
      { text: 'ลบ', style: 'destructive', onPress: () => onRemove(s.id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <View style={styles.savingsCard}>
          <Text style={styles.savingsLabel}>ประหยัดได้ถ้ายกเลิกที่ไม่ใช้</Text>
          <Text style={styles.savingsAmount}>
            ฿{Math.round(potentialMonthly).toLocaleString('th-TH')}
          </Text>
          <Text style={styles.savingsPeriod}>ต่อเดือน</Text>
          <Text style={styles.savingsYear}>
            (฿{Math.round(potentialYearly).toLocaleString('th-TH')} ต่อปี)
          </Text>
        </View>

        <Group
          title="แนะนำให้ยกเลิก"
          subtitle={`${grouped.cancel.length} รายการ`}
          color={colors.danger}
          items={grouped.cancel}
          actionLabel="ลบ"
          onAction={handleCancelOne}
        />

        <Group
          title="ลองพิจารณา"
          subtitle={`${grouped.review.length} รายการ`}
          color={colors.warning}
          items={grouped.review}
        />

        <Group
          title="ใช้บ่อย เก็บไว้ได้"
          subtitle={`${grouped.keep.length} รายการ`}
          color={colors.success}
          items={grouped.keep}
        />

        <View style={{ height: spacing.md }} />
        <Button title="กลับหน้าหลัก" onPress={() => router.back()} fullWidth size="lg" />
      </ScrollView>
    </SafeAreaView>
  );
}

function Group({
  title,
  subtitle,
  color,
  items,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle: string;
  color: string;
  items: Subscription[];
  actionLabel?: string;
  onAction?: (s: Subscription) => void;
}) {
  if (items.length === 0) return null;
  return (
    <View>
      <View style={styles.groupHeader}>
        <View style={[styles.groupDot, { backgroundColor: color }]} />
        <Text style={styles.groupTitle}>{title}</Text>
        <Text style={styles.groupSub}>{subtitle}</Text>
      </View>
      <View style={styles.groupCard}>
        {items.map((s, i) => (
          <View
            key={s.id}
            style={[
              styles.groupRow,
              i < items.length - 1 && {
                borderBottomColor: colors.border,
                borderBottomWidth: StyleSheet.hairlineWidth,
              },
            ]}
          >
            <View style={[styles.serviceMini, { backgroundColor: s.color }]}>
              <Text style={styles.serviceMiniText}>{s.icon ?? s.name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.groupRowName}>{s.name}</Text>
              <Text style={styles.groupRowAmount}>
                ฿{Math.round(monthlyAmount(s)).toLocaleString('th-TH')} / เดือน
              </Text>
            </View>
            {actionLabel && onAction && (
              <Pressable onPress={() => onAction(s)} style={styles.actionBtn}>
                <Text style={styles.actionBtnText}>{actionLabel}</Text>
              </Pressable>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },

  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, gap: spacing.sm },
  progressLabel: { ...typography.tiny, color: colors.textMuted, textAlign: 'center' },
  progressTrack: { height: 4, backgroundColor: colors.surfaceAlt, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary },

  card: {
    margin: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    ...shadow.card,
  },
  serviceIcon: {
    width: 80, height: 80,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  serviceIconText: { fontSize: 40 },
  serviceName: { ...typography.h1, color: colors.text },
  serviceMeta: { ...typography.small, color: colors.textMuted },
  servicePrice: { ...typography.h2, color: colors.primary, marginTop: spacing.sm },
  servicePriceYear: { ...typography.small, color: colors.textMuted },

  question: {
    ...typography.h3,
    color: colors.text,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },

  options: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  option: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: spacing.xs,
    ...shadow.card,
  },
  optionEmoji: { fontSize: 36 },
  optionLabel: { ...typography.bodyStrong, color: colors.text },
  optionHint: { ...typography.tiny, fontWeight: '600' },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.xl,
  },
  back: { ...typography.body, color: colors.textMuted },
  skip: { ...typography.body, color: colors.textMuted },

  emptyWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
  emptyTitle: { ...typography.h2, color: colors.text },
  emptySub: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm, textAlign: 'center' },

  savingsCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadow.raised,
  },
  savingsLabel: { ...typography.small, color: colors.white, opacity: 0.85 },
  savingsAmount: { ...typography.display, color: colors.white, marginTop: spacing.sm },
  savingsPeriod: { ...typography.body, color: colors.white, opacity: 0.85 },
  savingsYear: { ...typography.small, color: colors.white, opacity: 0.7, marginTop: spacing.xs },

  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.sm,
  },
  groupDot: { width: 8, height: 8, borderRadius: 4 },
  groupTitle: { ...typography.h3, color: colors.text },
  groupSub: { ...typography.small, color: colors.textMuted, marginLeft: 'auto' },

  groupCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
  },
  serviceMini: {
    width: 36, height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceMiniText: { fontSize: 18 },
  groupRowName: { ...typography.bodyStrong, color: colors.text },
  groupRowAmount: { ...typography.small, color: colors.textMuted, marginTop: 2 },

  actionBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.danger + '15',
    borderRadius: radius.md,
  },
  actionBtnText: { ...typography.small, color: colors.danger, fontWeight: '700' },
});
