import { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, parseISO } from 'date-fns';
import { th } from 'date-fns/locale';
import { useAuth } from '@/hooks/useAuth';
import { monthlyAmount, useSubscriptions, yearlyAmount } from '@/hooks/useSubscriptions';
import { SubscriptionForm } from '@/components/subscription/SubscriptionForm';
import { Button } from '@/components/ui/Button';
import { CATEGORY_MAP } from '@/constants/subscriptions';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';

export default function SubscriptionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { subscriptions, update, remove } = useSubscriptions(user?.id ?? 'demo');
  const sub = useMemo(() => subscriptions.find((s) => s.id === id), [subscriptions, id]);
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!sub) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.notFound}>ไม่พบรายการนี้</Text>
      </SafeAreaView>
    );
  }

  const meta = CATEGORY_MAP[sub.category];

  const handleDelete = () => {
    Alert.alert('ลบสมาชิก', `ยืนยันลบ "${sub.name}" ?`, [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ลบ',
        style: 'destructive',
        onPress: async () => {
          await remove(sub.id);
          router.back();
        },
      },
    ]);
  };

  if (editing) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <SubscriptionForm
          initial={{
            name: sub.name,
            amount: sub.amount,
            currency: sub.currency,
            billingCycle: sub.billingCycle,
            nextBillingDate: sub.nextBillingDate,
            startDate: sub.startDate,
            category: sub.category,
            color: sub.color,
            icon: sub.icon,
          }}
          submitLabel="บันทึกการแก้ไข"
          submitting={submitting}
          onSubmit={async (vals) => {
            setSubmitting(true);
            try {
              await update(sub.id, vals);
              setEditing(false);
            } finally {
              setSubmitting(false);
            }
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <View style={[styles.hero, { backgroundColor: sub.color }]}>
          <Text style={styles.heroIcon}>{sub.icon ?? sub.name[0]}</Text>
          <Text style={styles.heroName}>{sub.name}</Text>
          <Text style={styles.heroCategory}>
            {meta.emoji} {meta.labelTh}
          </Text>
        </View>

        <View style={styles.card}>
          <Detail label="ราคา" value={`${sub.currency} ${sub.amount.toLocaleString()}`} />
          <Detail label="รอบบิล" value={cycleLabel(sub.billingCycle)} />
          <Detail
            label="รายเดือนเฉลี่ย"
            value={`฿${Math.round(monthlyAmount(sub)).toLocaleString('th-TH')}`}
          />
          <Detail
            label="รายปี"
            value={`฿${Math.round(yearlyAmount(sub)).toLocaleString('th-TH')}`}
          />
          <Detail
            label="วันชำระถัดไป"
            value={format(parseISO(sub.nextBillingDate), 'd MMM yyyy', { locale: th })}
          />
          <Detail
            label="เริ่มสมัครเมื่อ"
            value={format(parseISO(sub.startDate), 'd MMM yyyy', { locale: th })}
          />
          <Detail label="สถานะ" value={statusLabel(sub.status)} />
        </View>

        <Button title="แก้ไข" onPress={() => setEditing(true)} fullWidth size="lg" />
        <Button title="ลบรายการนี้" variant="danger" onPress={handleDelete} fullWidth />
      </ScrollView>
    </SafeAreaView>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function cycleLabel(c: string) {
  return { weekly: 'รายสัปดาห์', monthly: 'รายเดือน', quarterly: 'ราย 3 เดือน', yearly: 'รายปี' }[c] ?? c;
}
function statusLabel(s: string) {
  return { active: 'ใช้งานอยู่', paused: 'หยุดชั่วคราว', canceled: 'ยกเลิกแล้ว', trial: 'ทดลองใช้' }[s] ?? s;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  notFound: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xxxl },
  hero: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    ...shadow.card,
  },
  heroIcon: { fontSize: 44 },
  heroName: { ...typography.h1, color: colors.white },
  heroCategory: { ...typography.body, color: colors.white, opacity: 0.85 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow.card,
  },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between' },
  detailLabel: { ...typography.body, color: colors.textMuted },
  detailValue: { ...typography.bodyStrong, color: colors.text },
});
