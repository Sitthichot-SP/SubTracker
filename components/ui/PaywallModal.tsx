import { Modal, StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { PREMIUM_PLANS } from '@/constants/subscriptions';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onPurchase: (productId: string) => Promise<void> | void;
  onRestore?: () => Promise<void> | void;
  busy?: boolean;
}

export function PaywallModal({ visible, onClose, onPurchase, onRestore, busy }: Props) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>ปลดล็อก Premium</Text>
          <Text style={styles.sub}>
            เพิ่มสมาชิกได้ไม่จำกัด · วิเคราะห์ขั้นสูง · ปฏิทินรายเดือน · แจ้งเตือนแบบกำหนดเอง
          </Text>

          <View style={styles.plans}>
            <PlanCard
              tag="คุ้มสุด"
              title={`฿${PREMIUM_PLANS.yearly.price} / ปี`}
              note={`เฉลี่ย ฿${Math.round(PREMIUM_PLANS.yearly.price / 12)} ต่อเดือน`}
              productId={PREMIUM_PLANS.yearly.productId}
              onPress={onPurchase}
              busy={busy}
              highlighted
            />
            <PlanCard
              title={`฿${PREMIUM_PLANS.monthly.price} / เดือน`}
              note="ยกเลิกได้ทุกเมื่อ"
              productId={PREMIUM_PLANS.monthly.productId}
              onPress={onPurchase}
              busy={busy}
            />
          </View>

          <View style={{ height: spacing.md }} />
          <Button title="กู้คืนการซื้อ" variant="ghost" onPress={() => onRestore?.()} />
          <Button title="ปิด" variant="secondary" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

function PlanCard({
  title,
  note,
  productId,
  tag,
  onPress,
  busy,
  highlighted,
}: {
  title: string;
  note: string;
  productId: string;
  tag?: string;
  onPress: (p: string) => void;
  busy?: boolean;
  highlighted?: boolean;
}) {
  return (
    <View
      style={[
        styles.plan,
        highlighted && { borderColor: colors.primary, borderWidth: 2 },
      ]}
    >
      {tag && (
        <View style={styles.tag}>
          <Text style={styles.tagText}>{tag}</Text>
        </View>
      )}
      <Text style={styles.planTitle}>{title}</Text>
      <Text style={styles.planNote}>{note}</Text>
      <View style={{ height: spacing.sm }} />
      <Button
        title="เลือก"
        size="sm"
        variant={highlighted ? 'primary' : 'secondary'}
        loading={busy}
        onPress={() => onPress(productId)}
        fullWidth
      />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background,
    padding: spacing.xl,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    gap: spacing.md,
    ...shadow.raised,
  },
  title: { ...typography.h1, color: colors.text },
  sub: { ...typography.body, color: colors.textMuted },
  plans: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  plan: {
    flex: 1,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    ...shadow.card,
  },
  planTitle: { ...typography.h3, color: colors.text },
  planNote: { ...typography.small, color: colors.textMuted },
  tag: {
    position: 'absolute',
    top: -10,
    right: spacing.md,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  tagText: { ...typography.tiny, color: colors.white },
});
