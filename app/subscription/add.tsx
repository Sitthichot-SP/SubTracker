import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SubscriptionForm } from '@/components/subscription/SubscriptionForm';
import { useAuth } from '@/hooks/useAuth';
import { useSubscriptions } from '@/hooks/useSubscriptions';
import { usePremium } from '@/hooks/usePremium';
import { PRESET_SERVICES } from '@/constants/subscriptions';
import { colors, radius, spacing, typography } from '@/constants/theme';
import type { PresetService } from '@/constants/subscriptions';
import type { SubscriptionInput } from '@/types/subscription';

export default function AddSubscriptionScreen() {
  const { user } = useAuth();
  const { create, subscriptions } = useSubscriptions(user?.id ?? 'demo');
  const premium = usePremium(subscriptions.length);
  const [submitting, setSubmitting] = useState(false);
  const [preset, setPreset] = useState<PresetService | null>(null);

  const handleSubmit = async (values: SubscriptionInput) => {
    if (premium.overLimit) {
      Alert.alert('ถึงขีดจำกัด', 'แผนฟรีรองรับ 5 รายการ — อัปเกรดเพื่อเพิ่มได้ไม่จำกัด');
      return;
    }
    setSubmitting(true);
    try {
      await create(values);
      router.back();
    } catch (e) {
      Alert.alert('บันทึกไม่สำเร็จ', (e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView>
        <Text style={styles.label}>เลือกจากบริการยอดนิยม</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.presetRow}
        >
          {PRESET_SERVICES.map((p) => (
            <View key={p.name} style={styles.presetItem}>
              <View style={[styles.presetIcon, { backgroundColor: p.color }]}>
                <Text style={styles.presetIconText}>{p.icon}</Text>
              </View>
              <Text style={styles.presetName} numberOfLines={1}>
                {p.name}
              </Text>
              <Text
                style={[styles.presetPick, preset?.name === p.name && { color: colors.primary }]}
                onPress={() => setPreset(p)}
              >
                {preset?.name === p.name ? '✓ เลือกแล้ว' : 'ใช้ค่านี้'}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.divider} />

        <SubscriptionForm
          initial={
            preset
              ? {
                  name: preset.name,
                  amount: preset.defaultAmount,
                  category: preset.category,
                  color: preset.color,
                  icon: preset.icon,
                  currency: 'THB',
                  billingCycle: 'monthly',
                }
              : undefined
          }
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  label: {
    ...typography.small,
    color: colors.textMuted,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  presetRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  presetItem: { alignItems: 'center', width: 80, gap: spacing.xs },
  presetIcon: {
    width: 48, height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetIconText: { fontSize: 22 },
  presetName: { ...typography.tiny, color: colors.text, textAlign: 'center' },
  presetPick: { ...typography.tiny, color: colors.textMuted, textAlign: 'center' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
});
