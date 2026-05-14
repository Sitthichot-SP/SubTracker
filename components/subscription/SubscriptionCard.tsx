import { Pressable, StyleSheet, Text, View } from 'react-native';
import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import { th } from 'date-fns/locale';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';
import { monthlyAmount } from '@/hooks/useSubscriptions';
import type { Subscription } from '@/types/subscription';

interface Props {
  subscription: Subscription;
  onPress?: (s: Subscription) => void;
  showCountdown?: boolean;
}

export function SubscriptionCard({ subscription, onPress, showCountdown = true }: Props) {
  const monthly = monthlyAmount(subscription);
  const daysLeft = differenceInCalendarDays(parseISO(subscription.nextBillingDate), new Date());
  const dateLabel = format(parseISO(subscription.nextBillingDate), 'd MMM', { locale: th });

  return (
    <Pressable
      onPress={() => onPress?.(subscription)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.icon, { backgroundColor: subscription.color }]}>
        <Text style={styles.iconText}>{subscription.icon ?? subscription.name.charAt(0)}</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {subscription.name}
        </Text>
        {showCountdown && (
          <Text style={styles.sub}>
            {dateLabel} · {daysLeft <= 0 ? 'วันนี้/เลยกำหนด' : `อีก ${daysLeft} วัน`}
          </Text>
        )}
      </View>

      <View style={styles.right}>
        <Text style={styles.amount}>
          ฿{Math.round(monthly).toLocaleString('th-TH')}
        </Text>
        <Text style={styles.cycle}>
          / {cycleLabel(subscription.billingCycle)}
        </Text>
      </View>
    </Pressable>
  );
}

function cycleLabel(c: Subscription['billingCycle']): string {
  switch (c) {
    case 'weekly':
      return 'สัปดาห์';
    case 'monthly':
      return 'เดือน';
    case 'quarterly':
      return '3 เดือน';
    case 'yearly':
      return 'ปี';
  }
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    gap: spacing.md,
    ...shadow.card,
  },
  pressed: { opacity: 0.85 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 20, color: colors.white, fontWeight: '700' },
  body: { flex: 1 },
  name: { ...typography.bodyStrong, color: colors.text },
  sub: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  amount: { ...typography.bodyStrong, color: colors.text },
  cycle: { ...typography.tiny, color: colors.textMuted, marginTop: 2 },
});
